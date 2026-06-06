import { useMemo, useState } from 'react'
import './App.css'

type Topic = 'qps' | 'storage' | 'network' | 'sheet'

type RangeControlProps = {
  label: string
  value: number
  min: number
  max: number
  step: number
  suffix?: string
  onChange: (value: number) => void
}

type MetricProps = {
  label: string
  value: string
  note?: string
}

const secondsPerDay = 86400

const formatCompact = (value: number) =>
  new Intl.NumberFormat('en-US', {
    notation: value >= 10000 ? 'compact' : 'standard',
    maximumFractionDigits: value >= 10000 ? 1 : 0,
  }).format(value)

const formatDecimal = (value: number, digits = 1) =>
  new Intl.NumberFormat('en-US', { maximumFractionDigits: digits }).format(value)

function RangeControl({ label, value, min, max, step, suffix = '', onChange }: RangeControlProps) {
  return (
    <label className="control">
      <span>
        {label}
        <strong>{formatCompact(value)}{suffix}</strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  )
}

function Metric({ label, value, note }: MetricProps) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {note ? <small>{note}</small> : null}
    </div>
  )
}

function App() {
  const [topic, setTopic] = useState<Topic>('qps')
  const [dailyActiveUsers, setDailyActiveUsers] = useState(50_000_000)
  const [requestsPerUser, setRequestsPerUser] = useState(120)
  const [peakFactor, setPeakFactor] = useState(4)
  const [readPercent, setReadPercent] = useState(90)
  const [uploadsPerDay, setUploadsPerDay] = useState(100_000_000)
  const [mediaSizeMb, setMediaSizeMb] = useState(2)
  const [metadataBytes, setMetadataBytes] = useState(500)
  const [retentionYears, setRetentionYears] = useState(3)
  const [replicationFactor, setReplicationFactor] = useState(3)
  const [indexOverhead, setIndexOverhead] = useState(20)
  const [responseSizeKb, setResponseSizeKb] = useState(850)
  const [cdnHitRate, setCdnHitRate] = useState(90)

  const calculations = useMemo(() => {
    const dailyRequests = dailyActiveUsers * requestsPerUser
    const averageQps = dailyRequests / secondsPerDay
    const peakQps = averageQps * peakFactor
    const readQps = peakQps * (readPercent / 100)
    const writeQps = peakQps - readQps

    const mediaTbPerDay = (uploadsPerDay * mediaSizeMb) / 1_000_000
    const metadataGbPerDay = (uploadsPerDay * metadataBytes) / 1_000_000_000
    const retainedRawPb = (mediaTbPerDay * 365 * retentionYears) / 1000
    const retainedMetadataTb = (metadataGbPerDay * 365 * retentionYears) / 1000
    const durableStoragePb = retainedRawPb * replicationFactor * (1 + indexOverhead / 100)
    const cacheTb = (mediaTbPerDay * 7 * readPercent) / 100

    const ingressGbps = (writeQps * mediaSizeMb * 8) / 1000
    const egressGbps = (readQps * responseSizeKb * 8) / 1_000_000
    const originEgressGbps = egressGbps * (1 - cdnHitRate / 100)
    const edgeSavedGbps = egressGbps - originEgressGbps

    return {
      dailyRequests,
      averageQps,
      peakQps,
      readQps,
      writeQps,
      mediaTbPerDay,
      metadataGbPerDay,
      retainedRawPb,
      retainedMetadataTb,
      durableStoragePb,
      cacheTb,
      ingressGbps,
      egressGbps,
      originEgressGbps,
      edgeSavedGbps,
    }
  }, [
    dailyActiveUsers,
    requestsPerUser,
    peakFactor,
    readPercent,
    uploadsPerDay,
    mediaSizeMb,
    metadataBytes,
    retentionYears,
    replicationFactor,
    indexOverhead,
    responseSizeKb,
    cdnHitRate,
  ])

  const readWidth = `${Math.max(8, readPercent)}%`
  const writeWidth = `${Math.max(8, 100 - readPercent)}%`
  const cdnWidth = `${cdnHitRate}%`

  return (
    <main className="app-shell">
      <section className="hero-panel" aria-labelledby="page-title">
        <div>
          <p className="eyebrow">Capacity Planning Visualizer</p>
          <h1 id="page-title">QPS, Storage, and Network in one interview-ready story</h1>
          <p className="hero-copy">
            Tune the assumptions while you narrate. The visuals turn back-of-the-envelope math into a clear system design walkthrough.
          </p>
        </div>
        <div className="scenario-card" aria-label="Current scenario summary">
          <span>Scenario</span>
          <strong>{formatCompact(dailyActiveUsers)} DAU</strong>
          <small>{formatCompact(calculations.dailyRequests)} daily requests at {peakFactor}x peak</small>
        </div>
      </section>

      <nav className="topic-tabs" aria-label="Capacity planning topics">
        {[
          ['qps', 'QPS & Compute'],
          ['storage', 'Storage'],
          ['network', 'Network'],
          ['sheet', 'Cheat Sheet'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={topic === id ? 'active' : ''}
            onClick={() => setTopic(id as Topic)}
          >
            {label}
          </button>
        ))}
      </nav>

      <section className="workspace">
        <aside className="controls-panel" aria-label="Scenario controls">
          <h2>Scenario Controls</h2>
          <RangeControl label="Daily active users" value={dailyActiveUsers} min={1_000_000} max={200_000_000} step={1_000_000} onChange={setDailyActiveUsers} />
          <RangeControl label="Requests per user per day" value={requestsPerUser} min={5} max={300} step={5} onChange={setRequestsPerUser} />
          <RangeControl label="Peak factor" value={peakFactor} min={1} max={8} step={0.5} suffix="x" onChange={setPeakFactor} />
          <RangeControl label="Read traffic" value={readPercent} min={10} max={99} step={1} suffix="%" onChange={setReadPercent} />
          <RangeControl label="Uploads per day" value={uploadsPerDay} min={1_000_000} max={250_000_000} step={1_000_000} onChange={setUploadsPerDay} />
          <RangeControl label="Average media size" value={mediaSizeMb} min={0.5} max={20} step={0.5} suffix=" MB" onChange={setMediaSizeMb} />
          <RangeControl label="Response size" value={responseSizeKb} min={50} max={5000} step={50} suffix=" KB" onChange={setResponseSizeKb} />
          <RangeControl label="CDN hit rate" value={cdnHitRate} min={0} max={99} step={1} suffix="%" onChange={setCdnHitRate} />
        </aside>

        <section className="stage" aria-live="polite">
          {topic === 'qps' && (
            <div className="topic-view">
              <div className="section-heading">
                <p className="eyebrow">Topic 1</p>
                <h2>QPS converts user behavior into compute pressure</h2>
              </div>
              <div className="formula-strip">
                <span>DAU</span>
                <span>x</span>
                <span>requests/user</span>
                <span>/</span>
                <span>86,400 sec</span>
                <strong>= average QPS</strong>
              </div>
              <div className="metric-grid">
                <Metric label="Daily requests" value={formatCompact(calculations.dailyRequests)} note="User activity converted to workload" />
                <Metric label="Average QPS" value={formatCompact(calculations.averageQps)} note="Smooth traffic over a full day" />
                <Metric label="Peak QPS" value={formatCompact(calculations.peakQps)} note={`${peakFactor}x burst capacity`} />
              </div>
              <div className="traffic-visual" aria-label="Read and write QPS split">
                <div className="lane read" style={{ width: readWidth }}>
                  <span>Reads</span>
                  <strong>{formatCompact(calculations.readQps)} QPS</strong>
                </div>
                <div className="lane write" style={{ width: writeWidth }}>
                  <span>Writes</span>
                  <strong>{formatCompact(calculations.writeQps)} QPS</strong>
                </div>
              </div>
              <p className="talking-point">Talking point: read-heavy systems push caching and fanout strategy; write-heavy systems stress durability, queues, and database write paths.</p>
            </div>
          )}

          {topic === 'storage' && (
            <div className="topic-view">
              <div className="section-heading">
                <p className="eyebrow">Topic 2</p>
                <h2>Storage grows from raw uploads into durable, indexed data</h2>
              </div>
              <div className="storage-stack" aria-label="Storage capacity stack">
                <div className="disk raw">
                  <span>Raw media</span>
                  <strong>{formatDecimal(calculations.retainedRawPb)} PB</strong>
                </div>
                <div className="disk replica">
                  <span>{replicationFactor}x replication</span>
                  <strong>{formatDecimal(calculations.retainedRawPb * replicationFactor)} PB</strong>
                </div>
                <div className="disk index">
                  <span>Index overhead</span>
                  <strong>{formatDecimal(calculations.durableStoragePb)} PB</strong>
                </div>
              </div>
              <div className="metric-grid">
                <Metric label="Media per day" value={`${formatDecimal(calculations.mediaTbPerDay)} TB`} note="Blob/object storage" />
                <Metric label="Metadata per day" value={`${formatDecimal(calculations.metadataGbPerDay)} GB`} note={`${metadataBytes} bytes per row`} />
                <Metric label="Hot cache target" value={`${formatDecimal(calculations.cacheTb)} TB`} note="One-week read working set" />
              </div>
              <div className="mini-controls">
                <RangeControl label="Metadata row size" value={metadataBytes} min={100} max={5000} step={100} suffix=" B" onChange={setMetadataBytes} />
                <RangeControl label="Retention period" value={retentionYears} min={1} max={5} step={1} suffix=" years" onChange={setRetentionYears} />
                <RangeControl label="Replication" value={replicationFactor} min={1} max={5} step={1} suffix="x" onChange={setReplicationFactor} />
                <RangeControl label="Index overhead" value={indexOverhead} min={0} max={50} step={5} suffix="%" onChange={setIndexOverhead} />
              </div>
              <p className="talking-point">Talking point: the raw number is only the opening bid. Replication, indexes, backups, and cache decide the real footprint.</p>
            </div>
          )}

          {topic === 'network' && (
            <div className="topic-view">
              <div className="section-heading">
                <p className="eyebrow">Topic 3</p>
                <h2>Network capacity is QPS multiplied by payload size</h2>
              </div>
              <div className="network-map" aria-label="Network ingress and egress map">
                <div className="node users">Users</div>
                <div className="pipe ingress">
                  <span>Ingress uploads</span>
                  <strong>{formatDecimal(calculations.ingressGbps)} Gbps</strong>
                </div>
                <div className="node origin">Origin</div>
                <div className="pipe egress">
                  <span>Origin egress after CDN</span>
                  <strong>{formatDecimal(calculations.originEgressGbps)} Gbps</strong>
                </div>
                <div className="node cdn">CDN</div>
              </div>
              <div className="cdn-bar" aria-label="CDN offload percentage">
                <div style={{ width: cdnWidth }}>
                  CDN handles {cdnHitRate}%
                </div>
              </div>
              <div className="metric-grid">
                <Metric label="Total user egress" value={`${formatDecimal(calculations.egressGbps)} Gbps`} note="Before cache offload" />
                <Metric label="Saved at CDN edge" value={`${formatDecimal(calculations.edgeSavedGbps)} Gbps`} note="Does not hit origin" />
                <Metric label="Bytes to bits" value="1 B = 8 b" note="Storage uses bytes, links use bits" />
              </div>
              <p className="talking-point">Talking point: egress is usually the expensive bottleneck. A high CDN hit rate turns a scary origin requirement into a manageable one.</p>
            </div>
          )}

          {topic === 'sheet' && (
            <div className="topic-view">
              <div className="section-heading">
                <p className="eyebrow">Outro</p>
                <h2>The mental cheat sheet for interviews</h2>
              </div>
              <div className="cheat-grid">
                <Metric label="1M requests/day" value="about 12 QPS" note="Round 86,400 to 100,000 for fast math" />
                <Metric label="100M requests/day" value="about 1,200 QPS" note="Then multiply by peak factor" />
                <Metric label="1B requests/day" value="about 12,000 QPS" note="Split reads and writes next" />
              </div>
              <div className="script-card">
                <h3>On-camera practice prompt</h3>
                <p>If an app has 50M DAU and each user posts 2 items per day, what is the write QPS? Drop the math before worrying about architecture.</p>
              </div>
              <div className="summary-flow">
                <span>Compute: QPS</span>
                <span>Storage: growth x years x overhead</span>
                <span>Network: QPS x payload x 8</span>
              </div>
            </div>
          )}
        </section>
      </section>
    </main>
  )
}

export default App
