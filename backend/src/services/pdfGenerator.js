const path = require('path');
const fs = require('fs');

const CHROME_PATH = process.env.CHROME_PATH || '/usr/bin/google-chrome-stable';

let puppeteer;
try {
  puppeteer = require('puppeteer-core');
} catch (e) {
  console.warn('puppeteer-core not available, PDF generation disabled:', e.message);
}

const SKILL_LABELS = {
  communication: 'Communication',
  collaboration: 'Collaboration',
  criticalThinking: 'Critical Thinking',
  creativity: 'Creativity',
  emotionalAgility: 'Emotional Agility',
  mindfulness: 'Mindfulness',
  selfLearning: 'Self-Learning Ability',
};

const INTERPRETATION_BANDS = [
  { min: 7, max: 21, label: 'Nascent' },
  { min: 21, max: 42, label: 'Developing' },
  { min: 42, max: 56, label: 'Proficient' },
  { min: 56, max: 70, label: 'Advanced' },
];

function getBand(total) {
  if (total < 7) return { label: '—' };
  for (const band of INTERPRETATION_BANDS) {
    if (total >= band.min && total < band.max) return band;
    if (total === 70 && band.max === 70) return band;
  }
  return { label: '—' };
}

const generateHtml = (data) => {
  const { studentName, grade, section, term, academicYear, skillScores, overallScore, observations, schoolName, previousScores } = data;
  const band = getBand(overallScore);
  const scoreDate = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });

  const skillRows = skillScores.map((ss) => {
    const label = SKILL_LABELS[ss.skill_area] || ss.skill_area;
    const score = parseFloat(ss.computed_score || 0);
    const overallEq = score * 7;
    const prevScore = previousScores ? previousScores[ss.skill_area] : null;
    const band = getBand(overallEq);
    const remark = ss.remarks || '';
    const changeIcon = prevScore !== null && prevScore !== undefined
      ? (score > prevScore ? '▲' : score < prevScore ? '▼' : '―')
      : '';
    return `
      <tr>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; font-weight: 600; color: #1B3A6B;">${label}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; text-align: center; font-weight: 700;">${score.toFixed(1)}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${prevScore !== null && prevScore !== undefined ? prevScore.toFixed(1) : '—'}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${changeIcon}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; text-align: center;"><span style="display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 700; background: ${band.label === 'Advanced' ? '#dbeafe' : band.label === 'Proficient' ? '#d1fae5' : band.label === 'Developing' ? '#fef3c7' : '#fee2e2'}; color: ${band.label === 'Advanced' ? '#1e40af' : band.label === 'Proficient' ? '#065f46' : band.label === 'Developing' ? '#92400e' : '#991b1b'};">${band.label}</span></td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb; font-size: 11px; color: #555;">${remark || '—'}</td>
      </tr>
    `;
  }).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        @page { margin: 20mm 15mm; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #333; font-size: 12px; line-height: 1.5; margin: 0; padding: 0; }
        .header { background: linear-gradient(135deg, #1B3A6B, #1A7A6E); color: white; padding: 24px 32px; }
        .header h1 { margin: 0; font-size: 22px; font-weight: 800; }
        .header .subtitle { font-size: 11px; opacity: 0.85; margin-top: 4px; }
        .header .logos { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
        .header .logos .brand { background: rgba(255,255,255,0.95); padding: 4px 10px; border-radius: 4px; font-weight: 800; font-size: 14px; color: #1B3A6B; }
        .header .logos .gold { color: #C8962E; }
        .student-info { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 12px; font-size: 11px; }
        .student-info .label { font-size: 9px; text-transform: uppercase; letter-spacing: 0.5px; opacity: 0.7; }
        .student-info .value { font-weight: 700; }
        .section-title { font-size: 13px; font-weight: 800; color: #1B3A6B; margin: 20px 0 12px; text-transform: uppercase; letter-spacing: 0.5px; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #f1f5f9; padding: 10px 12px; text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; border-bottom: 2px solid #e2e8f0; }
        td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; }
        .overall-row { background: #f8fafc; font-weight: 700; }
        .observations { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 16px; }
        .obs-box { border-radius: 8px; padding: 12px; }
        .obs-box h4 { margin: 0 0 6px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.3px; }
        .obs-box p { margin: 0; font-size: 11px; }
        .obs-strengths { background: #f0fdf4; border: 1px solid #bbf7d0; }
        .obs-strengths h4 { color: #166534; }
        .obs-improvements { background: #fffbeb; border: 1px solid #fde68a; }
        .obs-improvements h4 { color: #92400e; }
        .obs-recommendations { background: #eff6ff; border: 1px solid #bfdbfe; }
        .obs-recommendations h4 { color: #1e40af; }
        .footer { margin-top: 24px; padding-top: 12px; border-top: 1px solid #e5e7eb; font-size: 9px; color: #94a3b8; text-align: center; }
        .overall-score-box { display: inline-flex; align-items: center; gap: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 20px; margin-top: 12px; }
        .overall-score-box .score { font-size: 28px; font-weight: 800; color: #1B3A6B; }
        .overall-score-box .score-label { font-size: 10px; color: #64748b; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logos">
          <div class="brand">BRIGHT<span class="gold">MINDS</span></div>
          <span style="font-size: 11px; opacity: 0.7;">|</span>
          <span style="font-size: 11px; color: #C8962E; font-weight: 600;">Ascendia Global</span>
        </div>
        <h1>Student Life-Skill Development Summary Report</h1>
        <div class="subtitle">Assessment Report generated on ${scoreDate}</div>
        <div class="student-info">
          <div><div class="label">Student</div><div class="value">${studentName}</div></div>
          <div><div class="label">Grade / Section</div><div class="value">${grade} | ${section}</div></div>
          <div><div class="label">Term</div><div class="value">${term}</div></div>
          <div><div class="label">Academic Year</div><div class="value">${academicYear}</div></div>
        </div>
      </div>

      <div style="padding: 24px 32px;">
        <p style="font-size: 12px; color: #555; margin-bottom: 16px;">
          This report provides a comprehensive evaluation of the student's life-skill development
          across 7 core skill areas, each assessed through 5 specific indicators. Scores are on a
          scale of 1 (lowest) to 10 (highest) per indicator. The report enables comparison with
          the previous assessment session to track growth over time.
        </p>

        <div class="section-title">Skill Area Scores</div>
        <table>
          <thead>
            <tr>
              <th>Skill Area</th>
              <th style="text-align: center;">Present Session</th>
              <th style="text-align: center;">Last Session</th>
              <th style="text-align: center;">Change</th>
              <th style="text-align: center;">Interpretation</th>
              <th style="text-align: center;">Remarks</th>
            </tr>
          </thead>
          <tbody>
            ${skillRows}
            <tr class="overall-row">
              <td style="padding: 10px 12px; font-weight: 700; color: #1B3A6B;">Overall Score</td>
              <td style="padding: 10px 12px; text-align: center; font-weight: 700; font-size: 14px;">${overallScore.toFixed(1)} / 70</td>
              <td style="padding: 10px 12px; text-align: center;">${previousScores && previousScores.overall ? previousScores.overall.toFixed(1) : '—'}</td>
              <td style="padding: 10px 12px; text-align: center;"></td>
              <td style="padding: 10px 12px; text-align: center;"><span style="display: inline-block; padding: 3px 12px; border-radius: 12px; font-size: 12px; font-weight: 700; background: ${band.label === 'Advanced' ? '#dbeafe' : band.label === 'Proficient' ? '#d1fae5' : band.label === 'Developing' ? '#fef3c7' : '#fee2e2'}; color: ${band.label === 'Advanced' ? '#1e40af' : band.label === 'Proficient' ? '#065f46' : band.label === 'Developing' ? '#92400e' : '#991b1b'};">${band.label}</span></td>
            </tr>
          </tbody>
        </table>

        <div style="margin-top: 8px; font-size: 10px; color: #94a3b8;">
          <strong>Interpretation Guide:</strong> 7-21 Nascent | 21-42 Developing | 42-56 Proficient | 56-70 Advanced
        </div>

        <div class="section-title" style="margin-top: 24px;">Programme Manager Observations</div>
        <div class="observations">
          <div class="obs-box obs-strengths">
            <h4>Strengths</h4>
            <p>${observations.strengths || '—'}</p>
          </div>
          <div class="obs-box obs-improvements">
            <h4>Areas for Improvement</h4>
            <p>${observations.improvements || '—'}</p>
          </div>
          <div class="obs-box obs-recommendations">
            <h4>Recommendations</h4>
            <p>${observations.recommendations || '—'}</p>
          </div>
        </div>

        <div class="footer">
          BrightMinds LMS &mdash; Ascendia Global &mdash; Assessment Report<br>
          This is a computer-generated document.
        </div>
      </div>
    </body>
    </html>
  `;
};

const generatePdf = async (data, outputPath) => {
  if (!puppeteer) {
    throw new Error('PDF generation is not available. Puppeteer is not installed.');
  }

  const html = generateHtml(data);

  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: CHROME_PATH,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
      headless: true,
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfDir = path.dirname(outputPath);
    if (!fs.existsSync(pdfDir)) {
      fs.mkdirSync(pdfDir, { recursive: true });
    }

    await page.pdf({
      path: outputPath,
      format: 'A4',
      margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' },
      printBackground: true,
    });

    return outputPath;
  } catch (error) {
    console.error('PDF generation error:', error.message);
    throw error;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
};

const generatePdfBuffer = async (data) => {
  if (!puppeteer) {
    throw new Error('PDF generation is not available. Puppeteer is not installed.');
  }

  const html = generateHtml(data);

  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: CHROME_PATH,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
      headless: true,
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' },
      printBackground: true,
    });

    return pdfBuffer;
  } catch (error) {
    console.error('PDF generation error:', error.message);
    throw error;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
};

module.exports = { generatePdf, generatePdfBuffer, generateHtml };