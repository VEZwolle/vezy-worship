import { cloneDeep } from 'lodash-es'
import { splitSong } from './song/SongSplit.js'
import { splitTextCaption, titleLines } from './caption/CaptionSplit.js'
import { useSettingsStore } from '@/stores/settings.js'
import { textLinesBoxs } from './multi/TextLines.js'

export function addControlCloneDeep (presentation, noLivestream, splitSongLines, preview, startEnd) {
  if (!presentation) return cloneDeep(presentation)
  const resultPresentation = cloneDeep(presentation)
  const split = noLivestream ? 100 : 1
  const splitLines = resultPresentation.settings.noSplitLines ? 0 : splitSongLines
  const appSettingsStyles = useSettingsStore().safeStyles
  const fontFamily = appSettingsStyles.fontFamily
  let fontWeight, fontSize

  switch (resultPresentation.type) {
    case 'song':
      if (!resultPresentation.control) resultPresentation.control = {}
      if (!resultPresentation.control.selectedSectionIndex) {
          resultPresentation.control.selectedSectionIndex = 0
        }
        if (!resultPresentation.control.selectedSlideIndex) {
          resultPresentation.control.selectedSlideIndex = 0
        }
        if (resultPresentation.settings.translation) {
          // Use 1 line per slide
          resultPresentation.control.sections = splitSong(resultPresentation.settings.text, 1 * split, Math.floor(splitLines / 2))
          resultPresentation.control.translationSections = splitSong(resultPresentation.settings.translation, 1 * split, Math.floor(splitLines / 2))
        } else {
          // Use 2 lines per slide
          resultPresentation.control.sections = splitSong(resultPresentation.settings.text, 2 * split, splitLines)
          resultPresentation.control.translationSections = null // expliciet leeg: voorkomt dat een oude vertaling blijft hangen door deep-merge sync naar output schermen
        }
        if (!preview && startEnd) {
          // this.$store.startEnd = false // reset --> bijgolive
          if (resultPresentation.control.sections) {
            resultPresentation.control.selectedSectionIndex = resultPresentation.control.sections.length - 1
            resultPresentation.control.selectedSlideIndex = Math.max(resultPresentation.control.sections[resultPresentation.control.selectedSectionIndex].slides?.length - 1 || 0, 0)
          }
        }
      break
    case 'caption':
    case 'scripture':
      if (!resultPresentation.control) resultPresentation.control = {}
      if (!resultPresentation.control.selectedSectionIndex) {
          resultPresentation.control.selectedSectionIndex = 0
        }
        if (!resultPresentation.control.selectedSlideIndex) {
          resultPresentation.control.selectedSlideIndex = 0
        }
        fontWeight = {
          text: appSettingsStyles.b.caption.text.fontWeight,
          title: resultPresentation.settings.formatBeamer === 'Bijbeltekst'
            ? appSettingsStyles.b.caption.title.scripture.fontWeight
            : appSettingsStyles.b.caption.title.fontWeight
          }
        fontSize = useSettingsStore().captionFontSizeVw(resultPresentation.settings.formatBeamer)
        resultPresentation.control.beamerTitleLines = resultPresentation.settings.formatBeamer === 'Geen' ? [] : titleLines(resultPresentation.settings.title, resultPresentation.settings.formatBeamer, fontSize.title, fontFamily, fontWeight.title)
        if (noLivestream || resultPresentation.settings.formatLivestream === 'Geen') {
          resultPresentation.control.sections = splitTextCaption(resultPresentation.settings.text, resultPresentation.settings.formatBeamer, fontSize.text, fontFamily, fontWeight.text, resultPresentation.settings.maxBeamerLine || 7, 10000)
        } else {
          resultPresentation.control.sections = splitTextCaption(resultPresentation.settings.text, resultPresentation.settings.formatBeamer, fontSize.text, fontFamily, fontWeight.text, resultPresentation.settings.maxBeamerLine || 7, resultPresentation.settings.maxLivestreamChar || 500)
        }
        if (!preview && startEnd) {
          // this.$store.startEnd = false // reset --> bijgolive
          if (resultPresentation.control.sections) {
            resultPresentation.control.selectedSectionIndex = resultPresentation.control.sections.length - 1
            resultPresentation.control.selectedSlideIndex = resultPresentation.control.sections[resultPresentation.control.selectedSectionIndex].slides?.length - 1 || 0
          }
        }
      break
    case 'countdown':
      if (!resultPresentation.control) resultPresentation.control = { isFinished: true, remaining: '' }
      break
    case 'image':
    case 'multi':
      if (!resultPresentation.control) resultPresentation.control = {}
      if (!resultPresentation.control.tab) {
        resultPresentation.control.tab = 'both'
        if (noLivestream) {
          resultPresentation.control.tab = 'beamer'
        }
      }
      if (!resultPresentation.control.sections) {
        resultPresentation.control.sections = textLinesBoxs(resultPresentation.settings.textBoxs)
      }
      break
    case 'video':
      if (!resultPresentation.control) resultPresentation.control = {}
      resultPresentation.control.readyStateFirst = false
      resultPresentation.control.readyStateAll = false
      resultPresentation.control.oscTimeFactor = 0
      break
    default:
  }
  return resultPresentation
}
