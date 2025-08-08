const express = require('express')
const app = express()
const PORT = process.env.PORT || 8080

if (process.env.NODE_ENV !== 'production') require('./secrets')

app.get('/api', async (req, res, next) => {
  res.sendStatus(200)
})

app.listen(PORT, () => {
  console.log('Listening on port ', PORT);
});
const puppeteer = require('puppeteer')

const generateScreenshot = async url => {
  try {
    const browser = await puppeteer.launch()
    const page = await browser.newPage()
    await page.goto(url)
    await page.setViewport({width: 1920, height: 1080})
    // changes start here
    const video = await page.$('.html5-video-player')
    await page.evaluate(() => {
      let dom = document.querySelector('.ytp-chrome-bottom')
      dom.style.display = 'none'
    })
    await page.keyboard.press('Space')
    let image = await video.screenshot({encoding: 'base64'})
    // changes end here
    browser.close()
    return image
  } catch (err) {
    console.error(err.response)
  }
}
app.get('/api', async (req, res, next) => {
  // changes start here
  if (req.query.videoId === undefined || req.query.t === undefined) {
    res.send('Invalid videoId: ' + req.query.videoId + '&t=' + req.query.t)
    return
  }
  const {videoId, t} = req.query
  const url = `https://www.youtube.com/watch?v=${videoId}&t=${t}s`
  let screenshot = await generateScreenshot(url);
  // changes end here
  let img = Buffer.from(screenshot, 'base64');
  res.writeHead(200, {
    'Content-Type': 'image/png',
    'Content-Length': img.length
  });
  res.end(img);
});
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY

const getText = async (screenshot) => {
  const requestBody = {
    requests: [{
      image: { content: screenshot},
      features: [{
        type: 'DOCUMENT_TEXT_DETECTION',
        maxResults: 100
      }]
    }]
  }
  const response = await axios.post(
    `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_API_KEY}`,
    requestBody
  )
  return response.data
}