import { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, Table, TableRow, TableCell, BorderStyle, WidthType } from 'docx'
import { saveAs } from 'file-saver'

function makeRun(text, opts = {}) {
  return new TextRun({ text, font: 'Microsoft YaHei', size: opts.size || 21, bold: opts.bold, color: opts.color, italics: opts.italics })
}

// ── 优化后的简历导出 ──
export async function downloadResume(content) {
  const lines = content.trim().split('\n')
  const children = []

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) { children.push(new Paragraph({ spacing: { before: 80, after: 80 } })); continue }

    if (line.startsWith('## ') || line.startsWith('# ')) {
      const title = line.replace(/^#+/, '').trim()
      children.push(new Paragraph({
        children: [new TextRun({ text: title, bold: true, size: 32, font: 'Microsoft YaHei', color: '1F2937' })],
        alignment: AlignmentType.CENTER, spacing: { before: 200, after: 120 },
      }))
      // Add a thin divider
      children.push(new Paragraph({
        border: { bottom: { style: BorderStyle.SINGLE, size: 1, color: 'E5E7EB' } },
        spacing: { before: 0, after: 100 },
      }))
    } else if (line.startsWith('**') && line.endsWith('**')) {
      children.push(new Paragraph({
        children: [new TextRun({ text: line.slice(2, -2), bold: true, size: 24, font: 'Microsoft YaHei', color: '2563EB' })],
        spacing: { before: 120, after: 60 },
      }))
    } else if (line.match(/^\d{4}\.\d+/)) {
      // Date line with company info
      children.push(new Paragraph({
        children: [new TextRun({ text: line, bold: true, size: 22, font: 'Microsoft YaHei', color: '1F2937' })],
        spacing: { before: 120, after: 40 },
      }))
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      children.push(new Paragraph({
        children: [new TextRun({ text: '• ' + line.slice(2), size: 20, font: 'KaiTi', color: '4B5563' })],
        indent: { left: 360 }, spacing: { before: 20, after: 30 },
      }))
    } else {
      children.push(new Paragraph({
        children: [new TextRun({ text: line, size: 20, font: 'KaiTi', color: '4B5563' })],
        spacing: { before: 20, after: 30 },
      }))
    }
  }

  const doc = new Document({
    styles: {
      default: { document: { run: { font: 'Microsoft YaHei' } } },
    },
    sections: [{
      properties: { page: { margin: { top: 800, bottom: 800, left: 900, right: 900 } } },
      children,
    }],
  })
  saveAs(await Packer.toBlob(doc), '优化简历.docx')
}

// ── 面试问题导出 ──
export async function downloadQuestions(data) {
  const questions = data.questions || []
  const children = []

  // Title
  children.push(new Paragraph({
    children: [new TextRun({ text: '面试问题准备', bold: true, size: 36, font: 'Microsoft YaHei', color: '1F2937' })],
    alignment: AlignmentType.CENTER, spacing: { after: 60 },
  }))
  children.push(new Paragraph({
    children: [new TextRun({ text: '基于岗位JD深度分析生成', size: 20, font: 'Microsoft YaHei', color: '9CA3AF', italics: true })],
    alignment: AlignmentType.CENTER, spacing: { after: 200 },
  }))

  // Group by category
  const cats = [...new Set(questions.map(q => q.category))]
  let num = 1
  for (const cat of cats) {
    children.push(new Paragraph({
      children: [new TextRun({ text: cat, bold: true, size: 26, font: 'Microsoft YaHei', color: '2563EB' })],
      spacing: { before: 200, after: 80 },
    }))

    for (const q of questions.filter(q => q.category === cat)) {
      children.push(new Paragraph({
        children: [
          new TextRun({ text: `Q${num}: `, bold: true, size: 22, font: 'Microsoft YaHei', color: '1F2937' }),
          new TextRun({ text: q.question, size: 22, font: 'Microsoft YaHei', color: '1F2937' }),
        ],
        spacing: { before: 80, after: 40 },
      }))
      if (q.intent) {
        children.push(new Paragraph({
          children: [
            new TextRun({ text: '考察意图：', bold: true, size: 20, font: 'KaiTi', color: '6B7280' }),
            new TextRun({ text: q.intent, size: 20, font: 'KaiTi', color: '6B7280' }),
          ],
          indent: { left: 360 }, spacing: { after: 20 },
        }))
      }
      if (q.tips) {
        children.push(new Paragraph({
          children: [
            new TextRun({ text: '建议回答：', bold: true, size: 20, font: 'KaiTi', color: '6B7280' }),
            new TextRun({ text: q.tips, size: 20, font: 'KaiTi', color: '6B7280' }),
          ],
          indent: { left: 360 }, spacing: { after: 40 },
        }))
      }
      num++
    }
  }

  const doc = new Document({
    sections: [{ children, properties: { page: { margin: { top: 800, bottom: 800, left: 900, right: 900 } } } }],
  })
  saveAs(await Packer.toBlob(doc), '面试问题.docx')
}

// ── 注意事项导出 ──
export async function downloadTips(data) {
  const children = []

  children.push(new Paragraph({
    children: [new TextRun({ text: '面试注意事项', bold: true, size: 36, font: 'Microsoft YaHei', color: '1F2937' })],
    alignment: AlignmentType.CENTER, spacing: { after: 200 },
  }))

  const sections = [
    { key: 'preparation', title: '面试前准备' },
    { key: 'during', title: '面试中注意' },
    { key: 'questions_to_ask', title: '建议反问面试官' },
    { key: 'pitfalls', title: '常见雷区' },
    { key: 'follow_up', title: '面试后跟进' },
    { key: 'salary', title: '谈薪注意' },
  ]

  for (const sec of sections) {
    const val = data[sec.key]
    if (!val) continue
    children.push(new Paragraph({
      children: [new TextRun({ text: sec.title, bold: true, size: 24, font: 'Microsoft YaHei', color: '2563EB' })],
      spacing: { before: 160, after: 60 },
    }))

    const items = Array.isArray(val) ? val : [val]
    for (const item of items) {
      children.push(new Paragraph({
        children: [new TextRun({ text: '• ' + item, size: 20, font: 'KaiTi', color: '4B5563' })],
        indent: { left: 360 }, spacing: { after: 30 },
      }))
    }
  }

  const doc = new Document({
    sections: [{ children, properties: { page: { margin: { top: 800, bottom: 800, left: 900, right: 900 } } } }],
  })
  saveAs(await Packer.toBlob(doc), '面试注意事项.docx')
}
