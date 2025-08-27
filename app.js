/*
  Legal Third-Party Claims — Process Timeline
  - Renders stages as rectangles connected by lines
  - Shows two circles per stage:
      Big circle: cumulative days since first stage date
      Small circle: days since previous stage
  - Data source: window.TIMELINE_DATA or the sample below
*/

(function () {
  /** Parse yyyy-mm-dd to Date in local time */
  function parseDate(dateStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  /** Days difference (rounded) between two Dates */
  function diffDays(a, b) {
    const MS = 24 * 60 * 60 * 1000;
    const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((utcB - utcA) / MS);
  }

  /** Return data either from window or fallback sample */
  function getData() {
    if (Array.isArray(window.TIMELINE_DATA) && window.TIMELINE_DATA.length > 0) {
      return window.TIMELINE_DATA;
    }
    return [
      { name: "Notice Received", completedBy: "Alice", date: "2025-06-01", assignedTo: "Bob" },
      { name: "Review", completedBy: "Bob", date: "2025-06-04", assignedTo: "Cara" },
      { name: "Investigation", completedBy: "Cara", date: "2025-06-12", assignedTo: "Dinesh" },
      { name: "Response Drafted", completedBy: "Dinesh", date: "2025-06-18", assignedTo: "Erin" },
      { name: "Settlement", completedBy: "Erin", date: "2025-06-25", assignedTo: null }
    ];
  }

  /** Compute timing metrics */
  function computeTiming(stages) {
    if (stages.length === 0) return [];
    const startDate = parseDate(stages[0].date);
    return stages.map((s, idx) => {
      const currentDate = parseDate(s.date);
      const cumulativeDays = Math.max(0, diffDays(startDate, currentDate));
      const deltaDays = idx === 0 ? 0 : Math.max(0, diffDays(parseDate(stages[idx - 1].date), currentDate));
      return { ...s, cumulativeDays, deltaDays };
    });
  }

  /** Format pluralized day label */
  function daysLabel(n) {
    return `${n} day${n === 1 ? "" : "s"}`;
  }

  /** Render timeline into SVG */
  function renderTimeline(stages) {
    const svg = document.getElementById("timeline");
    const paddingX = 40;
    const paddingY = 40;
    const stageGapX = 260; // horizontal gap between stages
    const rectWidth = 220;
    const rectHeight = 110;
    const rectY = 160; // y-position of stage rectangles
    const bigR = 22;
    const smallR = 14;

    // Set size and viewBox responsively
    const totalWidth = paddingX * 2 + stageGapX * (stages.length - 1) + rectWidth;
    const totalHeight = 360;
    svg.setAttribute("viewBox", `0 0 ${totalWidth} ${totalHeight}`);
    svg.setAttribute("preserveAspectRatio", "xMinYMid meet");
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    // Draw connectors first (behind nodes)
    for (let i = 0; i < stages.length - 1; i++) {
      const x1 = paddingX + i * stageGapX + rectWidth;
      const y1 = rectY + rectHeight / 2;
      const x2 = paddingX + (i + 1) * stageGapX;
      const y2 = rectY + rectHeight / 2;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", x1);
      line.setAttribute("y1", y1);
      line.setAttribute("x2", x2);
      line.setAttribute("y2", y2);
      line.setAttribute("class", "connector");
      svg.appendChild(line);
    }

    // Draw stages
    stages.forEach((s, idx) => {
      const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
      const x = paddingX + idx * stageGapX;
      const y = rectY;

      // Rectangle
      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      rect.setAttribute("x", x);
      rect.setAttribute("y", y);
      rect.setAttribute("width", rectWidth);
      rect.setAttribute("height", rectHeight);
      rect.setAttribute("class", "stage-rect completed");
      rect.setAttribute("rx", 10);
      group.appendChild(rect);

      // Text labels inside rectangle
      const textStartX = x + 12;
      let textY = y + 22;

      const title = document.createElementNS("http://www.w3.org/2000/svg", "text");
      title.setAttribute("x", textStartX);
      title.setAttribute("y", textY);
      title.setAttribute("class", "label label-strong");
      title.textContent = s.name;
      group.appendChild(title);

      textY += 20;
      const doneBy = document.createElementNS("http://www.w3.org/2000/svg", "text");
      doneBy.setAttribute("x", textStartX);
      doneBy.setAttribute("y", textY);
      doneBy.setAttribute("class", "label");
      doneBy.textContent = `Completed: ${s.date} by ${s.completedBy}`;
      group.appendChild(doneBy);

      textY += 18;
      const assigned = document.createElementNS("http://www.w3.org/2000/svg", "text");
      assigned.setAttribute("x", textStartX);
      assigned.setAttribute("y", textY);
      assigned.setAttribute("class", "label-muted");
      assigned.textContent = `Assigned to: ${s.assignedTo || "-"}`;
      group.appendChild(assigned);

      // Big circle (cumulative days) above the rectangle
      const bigCx = x + rectWidth / 2;
      const bigCy = y - 40;
      const bigCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      bigCircle.setAttribute("cx", bigCx);
      bigCircle.setAttribute("cy", bigCy);
      bigCircle.setAttribute("r", bigR);
      bigCircle.setAttribute("class", "big-circle");
      group.appendChild(bigCircle);

      const bigLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
      bigLabel.setAttribute("x", bigCx);
      bigLabel.setAttribute("y", bigCy + 4);
      bigLabel.setAttribute("text-anchor", "middle");
      bigLabel.setAttribute("class", "label label-strong");
      bigLabel.textContent = String(s.cumulativeDays);
      group.appendChild(bigLabel);

      const bigCaption = document.createElementNS("http://www.w3.org/2000/svg", "text");
      bigCaption.setAttribute("x", bigCx);
      bigCaption.setAttribute("y", bigCy + bigR + 14);
      bigCaption.setAttribute("text-anchor", "middle");
      bigCaption.setAttribute("class", "label-muted");
      bigCaption.textContent = `Cumulative`;
      group.appendChild(bigCaption);

      // Small circle (delta days) near the connector to next stage
      const hasPrev = idx > 0;
      const smallCx = x - 20;
      const smallCy = y + rectHeight / 2;

      if (hasPrev) {
        const smallCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        smallCircle.setAttribute("cx", smallCx);
        smallCircle.setAttribute("cy", smallCy);
        smallCircle.setAttribute("r", smallR);
        smallCircle.setAttribute("class", "small-circle");
        group.appendChild(smallCircle);

        const smallLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
        smallLabel.setAttribute("x", smallCx);
        smallLabel.setAttribute("y", smallCy + 4);
        smallLabel.setAttribute("text-anchor", "middle");
        smallLabel.setAttribute("class", "label label-strong");
        smallLabel.textContent = String(s.deltaDays);
        group.appendChild(smallLabel);

        const smallCaption = document.createElementNS("http://www.w3.org/2000/svg", "text");
        smallCaption.setAttribute("x", smallCx);
        smallCaption.setAttribute("y", smallCy + smallR + 14);
        smallCaption.setAttribute("text-anchor", "middle");
        smallCaption.setAttribute("class", "label-muted");
        smallCaption.textContent = `Delta`;
        group.appendChild(smallCaption);
      }

      svg.appendChild(group);
    });
  }

  // Boot
  const raw = getData();
  const enriched = computeTiming(raw);
  renderTimeline(enriched);
})();

