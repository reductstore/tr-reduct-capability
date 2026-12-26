from pathlib import Path

HERE = Path(__file__).parent

SVG = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 430" width="100%" height="100%" role="img" aria-labelledby="title desc">
  <title id="title">ReductStore capability data flow</title>
  <desc id="desc">Each robot collects data with ReductBridge, stores it locally in ReductStore Pro, and pushes it to a separately deployed ReductStore destination.</desc>
  <defs>
    <style>
      :root {
        --card-bg: #FFFFFF;
        --card-brand: #2B0548;
        --brand-line: #2B0548;
        --card-accent: #DB817B;
        --card-stroke: #333333;
        --text-main: #333333;
        --text-muted: #666666;
        --text-inverse: #FFFFFF;
        --line: #333333;
        --zone: #F7F4FA;
      }

      @media (prefers-color-scheme: dark) {
        :root {
          --card-bg: #1E1E1E;
          --card-stroke: #555555;
          --text-main: #EFEFEF;
          --text-muted: #A0A0A0;
          --line: #EFEFEF;
          --zone: #262129;
          --brand-line: #BFA6DC;
        }
      }

      text {
        font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      }
      .mono {
        font-family: SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
      }
      .card-standard { fill: var(--card-bg); stroke: var(--card-stroke); stroke-width: 2; }
      .card-brand { fill: var(--card-brand); stroke: var(--card-stroke); stroke-width: 2; }
      .card-accent { fill: var(--card-accent); stroke: var(--card-stroke); stroke-width: 2; }
      .zone { fill: var(--zone); stroke: var(--card-stroke); stroke-width: 1.5; stroke-dasharray: 7 6; }
      .text-zone { font-weight: 700; font-size: 17px; fill: var(--text-main); }
      .text-title { font-weight: 700; font-size: 20px; fill: var(--text-main); }
      .text-title-inverse { font-weight: 700; font-size: 20px; fill: var(--text-inverse); }
      .text-subtitle { font-size: 15px; fill: var(--text-muted); }
      .text-subtitle-inverse { font-size: 15px; fill: var(--text-inverse); }
      .text-label { font-size: 15px; fill: var(--text-main); }
      .text-note { font-size: 14px; font-style: italic; fill: var(--text-muted); }
      .connector { stroke: var(--line); stroke-width: 2.5; fill: none; }
      .link { stroke: var(--line); stroke-width: 2.5; stroke-dasharray: 7 6; fill: none; }
      .arrow-head { fill: var(--line); }
    </style>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" class="arrow-head" />
    </marker>
  </defs>

  <rect x="30" y="35" width="480" height="350" rx="20" class="zone" />
  <text x="52" y="65" class="text-zone">On each robot</text>

  <rect x="110" y="90" width="320" height="60" rx="12" class="card-standard" />
  <text x="270" y="116" class="text-title" text-anchor="middle">Robot data</text>
  <text x="270" y="137" class="text-subtitle mono" text-anchor="middle">ROS 1/2 · MQTT · HTTP · shell</text>

  <path d="M270,150 L270,175" class="connector" marker-end="url(#arrow)" />

  <rect x="110" y="180" width="320" height="60" rx="12" class="card-accent" />
  <text x="270" y="206" class="text-title-inverse" text-anchor="middle">ReductBridge</text>
  <text x="270" y="227" class="text-subtitle-inverse" text-anchor="middle">collect and route records</text>

  <path d="M270,240 L270,265" class="connector" marker-end="url(#arrow)" />

  <rect x="85" y="270" width="370" height="82" rx="16" class="card-brand" />
  <text x="270" y="300" class="text-title-inverse" text-anchor="middle">ReductStore Pro</text>
  <text x="270" y="322" class="text-subtitle-inverse" text-anchor="middle">local time-series store · quota-controlled</text>
  <text x="270" y="342" class="text-subtitle-inverse" text-anchor="middle">keeps recording while the destination is unavailable</text>

  <text x="270" y="377" class="text-note" text-anchor="middle">repeat this setup on every robot</text>

  <rect x="690" y="100" width="380" height="230" rx="20" class="zone" />
  <text x="712" y="130" class="text-zone">Set up separately</text>

  <rect x="735" y="160" width="290" height="72" rx="16" class="card-brand" />
  <text x="880" y="190" class="text-title-inverse" text-anchor="middle">ReductStore</text>
  <text x="880" y="213" class="text-subtitle-inverse" text-anchor="middle">on premises · cloud server · cloud offering</text>

  <rect x="735" y="250" width="290" height="52" rx="14" class="card-standard" />
  <text x="880" y="281" class="text-label" text-anchor="middle">Web console · API · ReductSelect</text>

  <path d="M455,300 C545,300 595,196 735,196" class="link" marker-end="url(#arrow)" />
  <text x="590" y="260" class="text-label" text-anchor="middle">push replication</text>
  <text x="590" y="280" class="text-note" text-anchor="middle">one destination can receive many robots</text>
</svg>
'''


if __name__ == "__main__":
    (HERE / "architecture.svg").write_text(SVG, encoding="utf-8")
    print(HERE / "architecture.svg")
