
import './style.css'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

document.querySelector('#app').innerHTML = `
  <header class="header">
    <div class="logo">✍ HandWrite Studio</div>
    <span class="tagline">Your digital handwriting workspace</span>
  </header>

  <main class="workspace">
    <section class="editor">
      <h2>Write your notes</h2>
      <textarea id="inputText"
        placeholder="Start writing your notes here..."></textarea>

      <div class="controls">
        <label>Handwriting style
          <select id="fontStyle">
            <option value="Kalam">Kalam</option>
            <option value="Caveat">Caveat</option>
            <option value="Patrick Hand">Patrick Hand</option>
            <option value="Indie Flower">Indie Flower</option>
            <option value="Shadows Into Light">Shadows Into Light</option>
            <option value="Architects Daughter">Architects Daughter</option>
            <option value="Comic Neue">Comic Neue</option>
            <option value="Homemade Apple">Homemade Apple</option>
          </select>
        </label>

        <label>Ink colour
          <select id="inkColor">
            <option value="#174a9c">Blue</option>
            <option value="#171717">Black</option>
            <option value="#b52b35">Red</option>
            <option value="#16804a">Green</option>
          </select>
        </label>

        <label>Paper style
          <select id="paperStyle">
            <option value="lined">Lined paper</option>
            <option value="plain">Plain paper</option>
            <option value="grid">Grid paper</option>
          </select>
        </label>

        <label>Font size
          <select id="fontSize">
            <option value="18px">Small</option>
            <option value="22px" selected>Medium</option>
            <option value="26px">Large</option>
            <option value="30px">Extra Large</option>
          </select>
        </label>
      </div>

      <div class="buttons">
        <button id="clearBtn" class="clear-btn">Clear notes</button>
        <button id="pngBtn">Download PNG</button>
        <button id="pdfBtn">Download PDF</button>
      </div>

      <p id="status"></p>
    </section>

    <section class="preview-section">
      <h2>Live Preview</h2>
      <div id="paper" class="paper lined">
        <div id="previewText" class="handwriting">
          Your notes will appear here...
        </div>
      </div>
    </section>
  </main>
`

const inputText = document.querySelector('#inputText')
const previewText = document.querySelector('#previewText')
const fontStyle = document.querySelector('#fontStyle')
const inkColor = document.querySelector('#inkColor')
const paperStyle = document.querySelector('#paperStyle')
const fontSize = document.querySelector('#fontSize')
const paper = document.querySelector('#paper')
const status = document.querySelector('#status')

inputText.addEventListener('input', () => {
  previewText.textContent =
    inputText.value || 'Your notes will appear here...'
})

fontStyle.addEventListener('change', () => {
  previewText.style.fontFamily = `"${fontStyle.value}", cursive`
})

inkColor.addEventListener('change', () => {
  previewText.style.color = inkColor.value
})

paperStyle.addEventListener('change', () => {
  paper.className = `paper ${paperStyle.value}`
})

fontSize.addEventListener('change', () => {
  previewText.style.fontSize = fontSize.value
})

document.querySelector('#clearBtn').addEventListener('click', () => {
  inputText.value = ''
  previewText.textContent = 'Your notes will appear here...'
  status.textContent = ''
})

// Capture the notebook preview
async function capturePage() {
  await document.fonts.ready

  return await html2canvas(paper, {
    scale: 2,
    backgroundColor: '#fffefa',
    useCORS: true
  })
}

// Download as PNG
document.querySelector('#pngBtn').addEventListener('click', async () => {
  try {
    status.textContent = 'Preparing PNG...'

    const canvas = await capturePage()

    const link = document.createElement('a')
    link.download = 'handwritten-notes.png'
    link.href = canvas.toDataURL('image/png')
    link.click()

    status.textContent = 'PNG downloaded successfully!'
  } catch (error) {
    console.error(error)
    status.textContent = 'PNG download failed. Please try again.'
  }
})

// Download as PDF
document.querySelector('#pdfBtn').addEventListener('click', async () => {
  try {
    status.textContent = 'Preparing PDF...'

    const canvas = await capturePage()
    const image = canvas.toDataURL('image/png')

    const pdf = new jsPDF('p', 'mm', 'a4')

    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()

    const ratio = Math.min(
      pageWidth / canvas.width,
      pageHeight / canvas.height
    )

    const width = canvas.width * ratio
    const height = canvas.height * ratio

    pdf.addImage(
      image,
      'PNG',
      (pageWidth - width) / 2,
      5,
      width,
      height
    )

    pdf.save('handwritten-notes.pdf')

    status.textContent = 'PDF downloaded successfully!'
  } catch (error) {
    console.error(error)
    status.textContent = 'PDF download failed. Please try again.'
  }
})
