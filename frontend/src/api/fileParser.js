import * as pdfjsLib from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl

export async function extractPDFText(file) {
  const buf = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise
  const pages = []
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    pages.push(content.items.map(it => it.str).join(' '))
  }
  const text = pages.join('\n\n')
  if (!text || text.trim().length < 15) throw new Error('此PDF为扫描件，无法提取文字。请上传文字版PDF')
  return text
}

let mammothModule = null
async function getMammoth() {
  if (!mammothModule) mammothModule = await import('mammoth')
  return mammothModule.default
}

export async function extractDocxText(file) {
  const mammoth = await getMammoth()
  const buf = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer: buf })
  const text = result.value.trim()
  if (!text || text.length < 15) throw new Error('无法从Word文档中提取文字')
  return text
}

export async function extractText(file) {
  const name = file.name.toLowerCase()
  if (name.endsWith('.pdf')) return extractPDFText(file)
  if (name.endsWith('.docx') || name.endsWith('.doc')) return extractDocxText(file)
  throw new Error('仅支持 PDF 和 Word (.docx) 格式')
}
