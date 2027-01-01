import { extend } from 'quasar'

export const serviceTypesList = [
  { label: 'Standaard (Alan Sans)', value: 'standaard' },
  { label: 'Standaard Vezy 2.x (Ubuntu)', value: 'vezy2default' },
  { label: 'Glow vezy 2.x (CMG Sans)', value: 'vezy2glow' },
  { label: 'Eigen instellingen', value: 'custom' }
]
export const serviceTypesFont = [
  { label: 'Alan Sans', value: '\'Alan Sans\', Ubuntu, sans-serif' },
  { label: 'Ubuntu', value: 'Ubuntu, sans-serif' },
  { label: 'CMG Sans (kapitalen)', value: 'CMG Sans, sans-serif' }
]
export const serviceTypesPosition = [
  { label: 'Bovenin (standaard)', value: 'top' },
  { label: 'Gecentreerd (glow)', value: 'mid' }
]

const vezyFullDefault = {
  fontFamily: '\'Alan Sans\', Ubuntu, sans-serif', //'\'Alan Sans\', Ubuntu, sans-serif' //'Ubuntu, sans-serif' // 'CMG Sans, sans-serif'
  b: { // beamer
    song: {
      fill: '#fff',
      stroke: '#000',
      fontStyle: 'normal',
      fontWeight: 500,
      fontSize: '3.8vw',
      lineHeight: '4.4vw',
      strokeWidth: '0vw',
      shadow: false,
      position: 'top',
      translation: {
        fill: '#ACA896',
        stroke: '#000',
        fontStyle: 'normal',
        fontWeight: 400,
        fontSize: '3.4vw',
        lineHeight: '4.4vw',
        strokeWidth: '0vw',
        shadow: false
      }
    },
    caption: {
      text: {
        fill: '#fff',
        stroke: '#000',
        // fontStyle: 'normal', // wordt in textvak zelf aangepast
        fontWeight: 500,
        fontSize: '3.4vw',
        lineHeight: '4.4vw',
        strokeWidth: '0vw',
        shadow: false,
        sup: {
          fill: '#ACA896'
        },
        title: {
          fontSize: '5vw',
          lineHeight: '6vw',
        },
        thema: {
          fontSize: '2.5vw',
          lineHeight: '3.1vw',
        }
      },
      title: {
        fill: '#fff',
        stroke: '#000',
        fontStyle: 'normal',
        fontWeight: 700,
        fontSize: '4.6vw',
        lineHeight: '5vw',
        strokeWidth: '0vw',
        shadow: false,
        scripture: {
          fill: '#C7C9C1', //rgba(255, 255, 255, 0.6)',
          stroke: '#00000099', // rgba(0, 0, 0, 0.6)'
          fontStyle: 'normal',
          fontWeight: 400,
          strokeWidth: '0vw',
          shadow: false
        },
        title: {
          fontSize: '6vw',
          lineHeight: '6.6vw',
        },
        thema: {
          fontSize: '5.8vw',
          lineHeight: '6.6vw',
        }
      },
      label:{ // theme
        fill: '#fff',
        stroke: '#000',
        fontStyle: 'normal',
        fontWeight: 300,
        fontSize: '2.6vw',
        lineHeight: '2.6vw',
        strokeWidth: '0vw',
        shadow: false
      }
    },
    message: {
      background: '#d7ae00',
      fill: '#1a361d',
      fontStyle: 'normal',
      fontWeight: 600,
      fontSize: '3.4vw',
    }
  },
  l: { // livestream
    song: {
      fill: '#fff',
      stroke: '#000',
      fontStyle: 'normal',
      fontWeight: 500,
      fontSize: '3.8vw',
      lineHeight: '4.4vw',
      strokeWidth: '0.3vw',
      shadow: true,
      translation: {
        fill: '#ACA896',
        stroke: '#000',
        fontStyle: 'normal',
        fontWeight: 400,
        fontSize: '3vw',
        lineHeight: '4.2vw',
        strokeWidth: '0.25vw',
        shadow: true
      }
    },
    caption: {
      text: {
        background: '#DCDAD2',
        fill: '#1a361d',
        fontWeight: 400
      },
      title: {
        background: '#d7ae00',
        fill: '#1a361d',
        fontStyle: 'normal',
        fontWeight: 600
      }
    },
    countdown: {
      fill: '#fff',
      stroke: '#000',
      fontStyle: 'normal',
      fontWeight: 500,
      fontSize: '3.4vw',
      strokeWidth: '0.4vw',
      shadow: true
    }
  }
}

const vezy2default = {
  fontFamily: 'Ubuntu, sans-serif',
  b: { // beamer
    song: {
      position: 'top',
      fill: '#fff',
      stroke: '#000',
      fontStyle: 'normal',
      fontWeight: 400,
      fontSize: '3.8vw',
      lineHeight: '4.4vw',
      strokeWidth: '0.5vw',
      shadow: true,
      translation: {
        fill: '#bbb',
        stroke: '#000',
        fontStyle: 'italic',
        fontWeight: 400,
        fontSize: '3.4vw',
        lineHeight: '4.4vw',
        strokeWidth: '0.4vw',
        shadow: true
      }
    },
    caption: {
      text: {
        fill: '#fff',
        stroke: '#000',
        // fontStyle: 'normal', // wordt in textvak zelf gewijzigd
        fontWeight: 400,
        fontSize: '3.4vw',
        lineHeight: '4.4vw',
        strokeWidth: '0.5vw',
        shadow: true,
        sup: {
          fill: '#808080'
        },
        title: {
          fontSize: '5vw',
          lineHeight: '6vw',
        },
        thema: {
          fontSize: '2.5vw',
          lineHeight: '3.1vw',
        }
      },
      title: {
        fill: '#fff',
        stroke: '#000',
        fontStyle: 'normal',
        fontWeight: 700,
        fontSize: '4.6vw',
        lineHeight: '5vw',
        strokeWidth: '0.5vw',
        shadow: true,
        scripture: {
          fill: '#ffffff99', //rgba(255, 255, 255, 0.6)',
          stroke: '#00000099', // rgba(0, 0, 0, 0.6)'
          fontStyle: 'normal',
          fontWeight: 300,
          strokeWidth: '0.5vw',
          shadow: true
        },
        title: {
          fontSize: '6vw',
          lineHeight: '6.6vw',
        },
        thema: {
          fontSize: '5.8vw',
          lineHeight: '6.6vw',
        }
      },
      label: {
        fill: '#fff',
        stroke: '#000',
        fontStyle: 'italic',
        fontWeight: 400,
        fontSize: '2.6vw',
        lineHeight: '2.6vw',
        strokeWidth: '0.3vw',
        shadow: true
      }
    },
    message: {
      background: '#a64d8a',
      fill: '#fff',
      fontStyle: 'normal',
      fontWeight: 400,
      fontSize: '3.4vw',
    }
  },
  l: { // livestream
    song: {
      fill: '#fff',
      stroke: '#000',
      fontStyle: 'normal',
      fontWeight: 400,
      fontSize: '3.8vw',
      lineHeight: '4.4vw',
      strokeWidth: '0.5vw',
      shadow: true,
      translation: {
        fill: '#bbb',
        stroke: '#000',
        fontStyle: 'italic',
        fontWeight: 400,
        fontSize: '3vw',
        lineHeight: '4.2vw',
        strokeWidth: '0.4vw',
        shadow: true
      }
    },
    caption: {
      text: {
        background: '#fff',
        fill: '#000',
        fontWeight: 400
      },
      title: {
        background: '#a64d8a',
        fill: '#fff',
        fontStyle: 'normal',
        fontWeight: 400
      }
    },
    countdown: {
      fill: '#fff',
      stroke: '#000',
      fontStyle: 'normal',
      fontWeight: 400,
      fontSize: '3.4vw',
      strokeWidth: '0.5vw',
      shadow: true
    }
  }
}
const vezy2glow =
  extend (true, {}, vezy2default,
    { // zelfde als vezy2default, alleen aanpassingen aan onderdelen. let op bij vervangen sub array
      fontFamily: 'CMG Sans, sans-serif',
      b: { // beamer
        song: {
          position: 'mid'
        }
      }
    }
  )

export default vezyFullDefault

export function getStylesServiceType (serviceType) {
  switch (serviceType) {
    case 'vezy2glow':
      return vezy2glow
    case 'vezy2default':
      return vezy2default
    case 'standaard':
    case 'custom':
    default:
      return vezyFullDefault
  }
}

export const colorList = [
  { label: 'chromakey', value: '#00ff00' },
  { label: 'zwart', value: '#000' },
  { label: 'wit', value: '#fff' },
  { label: 'groen-100', value: '#1a361d' },
  { label: 'groen-50', value: '#7D8572' },
  { label: 'groen-20', value: '#C7C9C1' },
  { label: 'olijf-100', value: '#656446' },
  { label: 'olijf-50', value: '#ACA896' },
  { label: 'olijf-20', value: '#DCDAD2' },
  { label: 'zand-100', value: '#d6ccbf' },
  { label: 'zand-50', value: '#EBE5DF' },
  { label: 'zand-20', value: '#F7F5F3' },
  { label: 'geel', value: '#d7ae00' },
  { label: 'paars', value: '#9f8bb3' }
]
