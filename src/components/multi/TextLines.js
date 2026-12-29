import { wrapTextLinesFormat } from '../common/WrapText.js'

const beamerFont = 'Ubuntu, "-apple-system", "Helvetica Neue", Helvetica, Arial, sans-serif'

export function textLinesBoxs (textBoxs = []) {
  // convert html text to format text for svg
  const contolTextBoxs = []
  const fontSizeVw = 3.4
  const textTspanDy = '4.4vw'
  
  for (let i = 0 ; i < textBoxs.length; i++) {
    if (textBoxs[i].ro?.x !== undefined && textBoxs[i].lb?.x !== undefined) {
      if ((textBoxs[i].ro?.x - textBoxs[i].lb?.x) > 0) {
        if (textBoxs[i].text || textBoxs[i].bgColor) {
          contolTextBoxs.push(
            { 
              textLines: textLines(
                textBoxs[i].text, 
                textBoxs[i].ro.x - textBoxs[i].lb.x - 0.02,
                fontSizeVw
              ),
              textTspanDy: textTspanDy,
              lbText: {x: `${textBoxs[i].lb.x * 100 + 1}vw`, y: `${textBoxs[i].lb.y * 100}vh`},
              textClass: textBoxs[i].textClass,
              lb: {x: `${textBoxs[i].lb.x * 100}vw`, y: `${textBoxs[i].lb.y * 100}vh`},
              width: `${(textBoxs[i].ro.x - textBoxs[i].lb.x) * 100}vw`,
              height: `${(textBoxs[i].ro.y - textBoxs[i].lb.y) * 100}vh`,
              bgColor: textBoxs[i].bgColor
            }
          )
        }
      }
    }
  }

  return contolTextBoxs
}

function textToLines (text) {
  if (!text) return []
  // split text to main lines
  return text
    .replace(/<div>((<([biuspmal]*?)>)*?)<br>((<\/([biuspmal]*?)>)*?)<\/div>/g, '<br>') // lege regel tussenregel met alinea einden en eventuele opmaak <b><i><u><sup><small>
    .replace(/^<div>/, '') // remove 1e div wanneer opmaak niet standaard
    .replace(/^((<br>)+)<div>/, '$1') // remove 1e div of br-(br)-div (div-(i)-br-(/i)-/div-div)
    .replace(/<div>/g, '<br>') // overige alinea regeleinden
    .replace(/<\/div>/g, '') // icm bovenstaand
    .split('<br>')
}

function textLines (text, maxWidthFactor, fontSizeVw, font = beamerFont) {
  // for measurement text wrap (same as css)
  // and split to beamer sections
  let maxWidth = 1000 // fictive width
  let fontSize = 10 // 10px = 1.0vw /100%*1000px
  const letterSpacing = '0.1px' // = 0.01vw /100%*1000px
  const fontBold = '' // alleen invullen wanneer anders dan bold ; bijv. bold 700 => fontBold='700' 

  fontSize *= fontSizeVw
  maxWidth *= maxWidthFactor

  const textLinesTemp = wrapTextLinesFormat(textToLines(text), maxWidth, font, `${fontSize}px`, `${0.7 * fontSize}px`, `${0.7 * fontSize}px`, fontBold, letterSpacing)
  // output beamer sections [{formats:[{beamerlines}], plainText:string]], altijd op 1 pagina, geen splitsing (fictief op 10000 regels bepaald)
  return textLinesTemp[0] ? textLinesTemp[0].formats : []
  // output beamer section: [{beamerlines}]
}

