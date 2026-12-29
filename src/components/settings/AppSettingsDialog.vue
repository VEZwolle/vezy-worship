<template>
  <q-dialog ref="dialog" persistent square>
    <q-card>
      <q-toolbar class="bg-secondary text-white">
        <q-toolbar-title>Instellingen</q-toolbar-title>
        <q-btn v-close-popup flat round dense icon="close" @click="hide" />
      </q-toolbar>

      <q-tabs v-model="tab" class="text-grey" active-color="primary" indicator-color="primary" align="left" narrow-indicator :breakpoint="0">
        <q-tab name="settings" label="Opmaak" />
        <q-tab v-if="serviceType === 'custom'" name="settings2" label="Opmaak 2" />
        <q-tab name="api" label="api-key's" />
        <q-tab name="database" label="Zoeken/database" />
        <q-tab v-if="$q.platform.is.electron" name="displays" label="Output monitoren" />
        <q-tab v-if="$q.platform.is.electron" name="osc" label="OSC" />
        <q-tab v-if="$q.platform.is.electron" name="images" label="Standaard media" />
        <q-tab v-if="$q.platform.is.electron" name="autoupdate" label="Update" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="tab" animated>
        <q-tab-panel name="displays">
          <q-select v-model="displays.beamer" :options="availableDisplayOptions" emit-value map-options clearable label="Beamer" class="q-mb-sm" />
          <q-select v-model="displays.beamerAlpha" :options="availableDisplayOptions" emit-value map-options clearable label="Beamer alpha channel" class="q-mb-sm" />
          <q-select v-model="displays.livestream" :options="availableDisplayOptions" emit-value map-options clearable label="Livestream" class="q-mb-sm" />
          <q-select v-model="displays.livestreamAlpha" :options="availableDisplayOptions" emit-value map-options clearable label="Livestream alpha channel" class="q-mb-sm" />
          <q-select v-model="displays.stage" :options="availableDisplayOptions" emit-value map-options clearable label="Stage monitor" class="q-mb-sm" />
          <q-select v-model="displays.pcolive" :options="availableDisplayOptions" emit-value map-options clearable label="PCO Live" />
          <q-toggle v-model="showDisplayNr" checked-icon="check" color="primary" label="Monitor nummer weergeven" unchecked-icon="clear" @click="toggleShowDisplayNr" />
        </q-tab-panel>

        <q-tab-panel name="settings">
          <div class="text-h6">
            Lied opdelen
          </div>
          <q-input
            v-model.number="splitSongLines"
            type="number"
            outlined
            stack-label
            min="0"
            label="Splitsen aantal regels lied op beamer"
            :rules="[min0]"
          >
            <q-tooltip>
              Aantal regels zichtbaar op beamer<br>
              0 = niet opslplitsen.
            </q-tooltip>
          </q-input>
          <q-toggle
            v-model="newCaptionThemaLong"
            label="Nieuwe dienst: Alleen titel | Titel, Spreker, Aanbidding, Host"
          />
          <q-separator color="secondary" class="q-my-md" />

          <div class="text-h6">
            Achtergrond
          </div>
          <InputColor v-model="backgroundColor.beamer" clearable  label="Beamer achtergrond kleur (Leeg voor foto; of iets voor gebruik alpha channel)" class="q-mb-sm" />
          <InputColor v-model="backgroundColor.livestream" clearable label="Livestream achtergrond kleur (leeg voor zwart)" class="q-mb-sm" />

          <q-separator color="secondary" class="q-my-md" />

          <div class="text-h6">
            Dienst type
          </div>
          <q-select v-model="serviceType" :options="serviceTypesList" outlined emit-value map-options label="Opmaak type" class="col"
            @update:model-value="ChangeServiceTypeStyles()"
          />

          <q-separator color="secondary" class="q-my-md" />

          <q-toggle
            v-model="darkMode"
            label="Donkere modes"
            @click.stop="toggleDarkMode"
          />
        </q-tab-panel>

        <q-tab-panel name="settings2">
          <div class="text-h6">Opmaak instellingen</div>
          <div class="row q-gutter-x-sm">
            <q-select v-model="serviceType" :options="serviceTypesList" outlined emit-value map-options label="Opmaak type" class="col"
              @update:model-value="ChangeServiceTypeStyles()"
            />
            <q-select v-model="styles.fontFamily" :options="serviceTypesFont" :key="`font${stylesKey}`" outlined emit-value map-options label="Lettertype" class="col" />
            <q-btn
              :loading="loading"
              color="secondary"
              @click="updateStoreStyle()"
              label="Update Live" />
          </div>
          <q-btn label="Exporteer" @click="styleExportOutput" />
          <q-btn-dropdown split label="Importeer" @click="styleImportOutput">
            <q-list>
              <q-item v-for="(importServiceType, i) in serviceTypesList" :key="i" v-close-popup clickable @click="loadServiceTypeStyles(importServiceType.value)">
                <q-item-section>
                  <q-item-label>{{ importServiceType.label }}</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>

          <q-tabs v-model="tabSettings2" class="text-grey" active-color="primary" indicator-color="primary" align="left" narrow-indicator :breakpoint="0">
            <q-tab name="song" label="Liederen" />
            <q-tab name="caption" label="Titel/Bijbeltekst" />
            <q-tab name="countdown" label="Aftelklok" />
            <q-tab name="message" label="Mededeling" />
          </q-tabs>
          <q-separator />

          <q-tab-panels v-model="tabSettings2" animated>
            <q-tab-panel name="song">
              <div class="text-h6">Liederen Beamer</div>
              <div class="row q-gutter-x-sm">
                <div class="col column q-gutter-x-sm">
                  <div class="text-h7">
                    Positie
                  </div>
                  <q-select v-model="styles.b.song.position" :options="serviceTypesPosition" outlined emit-value map-options label="Hoogte liedtekst" class="col" />
                </div>
                <AppSettingsFont :key="`b.song${stylesKey}`" label="Liederen text" :font-settings="styles.b.song" class="col" />
                <AppSettingsFont :key="`b.song.trans${stylesKey}`" label="Vertaling tekst" :font-settings="styles.b.song.translation" class="col" />
              </div>
              <q-separator color="secondary" class="q-my-md" />

              <div class="row q-gutter-x-sm">
                <div class="col column q-gutter-x-sm">
                  <div class="text-h6">Liederen Livestream</div>
                </div>
                <AppSettingsFont :key="`l.song${stylesKey}`" label="Liederen text" :font-settings="styles.l.song" class="col" />
                <AppSettingsFont :key="`l.song.trans${stylesKey}`" label="Vertaling tekst" :font-settings="styles.l.song.translation" class="col" />
              </div>
            </q-tab-panel>

            <q-tab-panel name="caption">
              <div class="text-h6">Titels/Bijbeltekst Beamer</div>
              <div class="row q-gutter-x-sm">
                <AppSettingsFont :key="`b.caption.title${stylesKey}`" label="Titel Standaard" :font-settings="styles.b.caption.title" class="col" />
                <div class="col colum">
                  <AppSettingsFont :key="`b.caption.text${stylesKey}`" label="Text Standaard" :font-settings="styles.b.caption.text" />
                  <AppSettingsFont :key="`b.caption.text.sup${stylesKey}`" label="Nummer (sup)" :font-settings="styles.b.caption.text.sup" />
                </div>
              </div>
              <q-separator color="secondary" class="q-my-md" />
              <div class="row q-gutter-x-sm">
                  <AppSettingsFont :key="`b.caption.title${stylesKey}`" label="Titel bij Titel" :font-settings="styles.b.caption.title.title" class="col" />
                  <AppSettingsFont :key="`b.caption.text.title${stylesKey}`" label="Text bij Titel" :font-settings="styles.b.caption.text.title" class="col" />
              </div>
              <q-separator color="secondary" class="q-my-md" />
              <div class="row q-gutter-x-sm">
                  <AppSettingsFont :key="`b.caption.title${stylesKey}`" label="Titel bij Thema" :font-settings="styles.b.caption.title.thema" class="col" />
                  <AppSettingsFont :key="`b.caption.text.title${stylesKey}`" label="Text bij Thema" :font-settings="styles.b.caption.text.thema" class="col" />
              </div>
              <q-separator color="secondary" class="q-my-md" />
              <div class="row q-gutter-x-sm">
                <AppSettingsFont :key="`b.caption.title.scripture${stylesKey}`" label="Titel bij Bijbeltekst" :font-settings="styles.b.caption.title.scripture" class="col" />
                <AppSettingsFont :key="`b.caption.label${stylesKey}`" label="Label Thema" :font-settings="styles.b.caption.label" class="col" />
              </div>
              <q-separator color="secondary" class="q-my-md" />
              <div class="text-h6">Titels/Bijbeltekst Livestream</div>
              <div class="row q-gutter-x-sm">
                <AppSettingsFont :key="`l.caption.title${stylesKey}`" label="Titel" :font-settings="styles.l.caption.title" class="col" />
                <AppSettingsFont :key="`l.caption.text${stylesKey}`" label="Text" :font-settings="styles.l.caption.text" class="col" />
              </div>
            </q-tab-panel>

            <q-tab-panel name="countdown">
              <AppSettingsFont :key="`l.countdown${stylesKey}`" label="Aftelklok Livestream" :font-settings="styles.l.countdown" class="col" />
            </q-tab-panel>

            <q-tab-panel name="message">
              <AppSettingsFont :key="`message${stylesKey}`" label="Mededeling" :font-settings="styles.b.message" class="col" />
            </q-tab-panel>

          </q-tab-panels>
        </q-tab-panel>

        <q-tab-panel name="api">
          <div class="text">
            Voor het gebruik van onderstaande functies is een api - key nodig.
            <q-list dense>
              <q-item v-for="(apiFunction, index) in apiFunctions" :key="`api${index}`">
                <q-item-section avatar>
                  <q-icon color="primary" :name="apiFunction.icon" />
                </q-item-section>
                <q-item-section>{{ apiFunction.name }}</q-item-section>
              </q-item>
            </q-list>
          </div>
          <q-input v-model="vezyWorshipApiToken" dense outlined class="q-pt-md" label="Api key: gebruik online functies">
            <q-tooltip>Api key voor gebruik online functies</q-tooltip>
            <template #append>
              <q-icon v-if="vezyWorshipApiToken" name="cancel" class="cursor-pointer" @click="vezyWorshipApiToken = ''" />
            </template>
          </q-input>
        </q-tab-panel>

        <q-tab-panel name="osc">
          <q-checkbox v-model="osc.enabled" label="Output: OSC (Open Sound Control)" />
          <div>
            De data die via het OSC-protocol wordt verzonden is alleen platte teksten (zonder opmaak).<br>
            Er worden geen plaatjes of films verzonden. (zie de help voor meer infromatie.)
          </div>
          <div class="row">
            <q-input v-model="osc.outAddress" dense outlined class="col" label="OSC ontvanger adres (IP of DNS):">
              <q-tooltip>Bij gelijke computer: localhost<br> v.b.: 192.168.0.10</q-tooltip>
              <template #append>
                <q-icon v-if="osc.outAddress" name="cancel" class="cursor-pointer" @click="osc.outAddress = 'localhost'" />
              </template>
            </q-input>
            <q-input v-model="osc.outPort" dense outlined type="number" class="col2" label="OSC ontvanger poort:">
              <q-tooltip>Bij gelijke computer: localhost<br> v.b.: 192.168.0.10</q-tooltip>
              <template #append>
                <q-icon v-if="osc.outPort" name="cancel" class="cursor-pointer" @click="osc.outPort = 7000" />
              </template>
            </q-input>
          </div>
          <q-separator color="secondary" class="q-my-md" />
          <q-list dense bordered padding>
            <q-item-label header>Standaard bestemmingen</q-item-label>

            <q-item v-for="(value, name) in osc.output" :key="name" clickable v-ripple>
              <q-item-section>
                <q-input v-model="osc.output[name]" :label="name" label-color="secondary" stack-label dense>
                  <template #append>
                    <q-icon v-if="value" name="cancel" class="cursor-pointer" @click="osc.output[name] = ''" />
                  </template>
                </q-input>
              </q-item-section>
            </q-item>
          </q-list>
          <q-btn label="Bestemmingen terug naar standaard" @click="oscReset" />
          <q-btn label="Exporteer" @click="oscExportOutput" />
          <q-btn label="Importeer" @click="oscImportOutput" />
        </q-tab-panel>


        <q-tab-panel name="database">
          <div class="text-h6">
            Standaard liederen bestand:
          </div>
          <div class="row q-pt-sm">
            <div class="col-auto q-pt-xs" v-text="'Cloud'" />
            <div class="col-auto q-pt-sm q-px-xs">
              <img src="~@/assets/algolia-logo.svg" height="16">
            </div>
            <q-toggle v-model="searchBaseIsLocal" checked-icon="lyrics" unchecked-icon="cloud" color="primary" dense>
              <q-tooltip>cloud of locale database</q-tooltip>
            </q-toggle>
            <div class="col-auto q-pt-xs" v-text="'Lokaal bestand'" />
          </div>
          <q-select
            v-model="dbCollection"
            label="Standaard collectie"
            emit-value
            outlined
            dense
            options-dense
            :options="dbCollections"
            popup-content-style="height: 30vh;"
            class="q-my-sm"
            @click="loadCollectionDatabase"
            @popup-show="loadCollectionDatabase"
          >
            <template #prepend>
              <q-icon name="book" />
            </template>
            <template v-if="dbCollection" #append>
              <q-icon name="cancel" class="cursor-pointer" @click="dbCollection = ''" />
            </template>
          </q-select>
          <q-separator color="secondary" class="q-my-md" />
          <div class="row">
            <div class="col">
              <div class="row">
                <div class="col-auto q-pt-xs text-h6" v-text="'Cloud '" />
                <div class="col-auto q-pt-sm q-px-xs">
                  <img src="~@/assets/algolia-logo.svg" height="24">
                </div>
                <div class="col-auto q-pt-xs text-h6" v-text="' : '" />
              </div>
            </div>
            <q-select
              v-model="algoliaIndexId"
              label="Standaard Algolia database voor zoeken"
              emit-value
              outlined
              dense
              options-dense
              map-options
              :options="algoliaIndexNames"
              class="q-my-sm col"
              @update:model-value="resetDbCollections"
            />
          </div>
          <q-tabs v-model="algoliaTab" class="text-grey" active-color="primary" indicator-color="primary" align="left" :breakpoint="0">
            <q-tab v-for="algoliaIndexName in algoliaIndexNames" :key="algoliaIndexName.value" :name="algoliaIndexName.value" :label="algoliaIndexName.label" />
          </q-tabs>
          <q-tab-panels v-model="algoliaTab" animated>
            <q-tab-panel v-for="(algoliaIndexName, index) in algoliaIndexNames" :key="algoliaIndexName.value" :name="algoliaIndexName.value">
              <div class="row q-mt-sm">
                <q-btn label="Downloaden voor offline gebruik" :loading="isLoading" color="primary" @click="saveAlgoliaDatabase(algoliaIndexName.value)" />
                <template v-if="apiKeyEdit[index] === 'is ingesteld'">
                  <q-space />
                  <q-input v-model="userName" dense outlined class="q-mr-md" label="Gebruikersnaam bewerken">
                    <q-tooltip>Naam waaronder wijzigingen in de database worden opgeslagen</q-tooltip>
                  </q-input>
                  <q-btn :disable="apiKeyEdit[index] !== 'is ingesteld'" label="bewerken" color="primary" @click="editSongAlgoliaDatabase(algoliaIndexName.value)" />
                </template>
              </div>
              <q-separator color="secondary" class="q-my-md" />
              <div class="text">
                Voor het bewerken van de cloud liederen database is extra api - key nodig:
              </div>
              <q-input v-model="apiKeyEdit[index]" dense outlined label="Api key: bewerken online gegevens algolia">
                <q-tooltip>Api key voor bewerken database algolia</q-tooltip>
                <template #append>
                  <q-icon v-if="apiKeyEdit[index]" name="cancel" class="cursor-pointer" @click="apiKeyEdit[index] = ''" />
                </template>
              </q-input>
            </q-tab-panel>
          </q-tab-panels>
          <q-separator color="secondary" class="q-my-md" />
          <div class="text-h6">
            Lokale database:
          </div>
          <div class="row">
            <q-btn label="Instellen" color="primary" @click="loadSongDatabase" />
            <q-btn label="Aanmaken" color="primary" class="col-auto q-ml-md" @click="newSongDatabase" />
            <q-space />
            <q-input v-model="userName" dense outlined class="q-mr-md" label="Gebruikersnaam bewerken">
              <q-tooltip>Naam waaronder wijzigingen in de database worden opgeslagen</q-tooltip>
            </q-input>
            <q-btn label="bewerken" color="primary" @click="editSongLocalDatabase" />
          </div>
          (wordt direct ingesteld bij geldige database)
          <q-badge v-if="songDatabase" class="q-mb-sm">
            {{ songDatabase }}
          </q-badge>
        </q-tab-panel>

        <q-tab-panel name="images">
          <div class="q-mb-sm">
            Stel hier onder eigen plaatjes bestanden in voor de verschillende onderdelen. (1920x1080)
          </div>
          <div v-for="(imageFile, index) in imageFiles" :key="index" class="row q-gutter-sm">
            <div class="col q-gutter-sm">
              <q-btn color="primary" icon="image" :label="`Beamer: ${imageFile.label}`" class="full-width" @click="openPresentationPresetsSettings(imageFile.beamer)" />
              <template v-if="imageFile.beamer.handle">
                <q-btn dence @click="removePresentationPresetsSettings(imageFile.beamer)">
                  <q-img :key="imageFile.beamer" :src="imageFile.beamer.URL" height="9vh" :width="imageWidth" :style="imageBgStyle">
                    <q-tooltip>{{ imageFile.beamer.handle.name }}</q-tooltip>
                  </q-img>
                  <q-icon right name="close" />
                </q-btn>
              </template>
              <q-img v-else :key="imageFile.beamer" :src="imageFile.beamer.baseFileId" height="9vh" :width="imageWidth" :style="imageBgStyle" />
            </div>
            <div v-if="imageFile.name !== 'background'" class="col q-gutter-sm">
              <q-btn dence color="primary" icon="image" :label="`Livestream: ${imageFile.label}`" class="full-width" @click="openPresentationPresetsSettings(imageFile.livestream)" />
              <template v-if="imageFile.livestream.handle">
                <q-img :key="imageFile.livestream" :src="imageFile.livestream.URL" height="9vh" :width="imageWidth" :style="imageBgStyle">
                  <q-tooltip>{{ imageFile.livestream.handle.name }}</q-tooltip>
                </q-img>
                <q-btn icon="close" @click="removePresentationPresetsSettings(imageFile.livestream)" />
              </template>
              <q-img v-else :key="imageFile.livestream" :src="imageFile.livestream.baseFileId" height="9vh" :width="imageWidth" :style="imageBgStyle" />
            </div>
          </div>
        </q-tab-panel>

        <q-tab-panel name="autoupdate">
          <q-checkbox v-model="autoupdate" label="Automatisch download & update Vezyworship" />
          <div>Wanneer er een update beschikbaar is wordt deze gedownload en na afsluiten van Vezyworship geinstalleerd.</div>
        </q-tab-panel>
      </q-tab-panels>

      <q-card-actions align="right">
        <q-btn :loading="loading" color="secondary" label="Opslaan" icon="save" @click="save" />
      </q-card-actions>
    </q-card>
  </q-dialog>
  <SearchDatabaseDialog ref="SearchDatabaseDialog" />
</template>

<script>
import { defineComponent } from 'vue'
import { extend } from 'quasar'
import { GetAlgoliaDatabase, getAlgoliaCollections, algoliaIndexNames } from '@/components/song/database/algolia.js'
import { imageFiles, openPresentationPresetsSettings, removePresentationPresetsSettings, setPresentationPresetsSettings } from '@/components/settings/presets-settings.js'
import oscOutput from '@/components/settings/osc-output-settings.js'
import stylesDefault, { serviceTypesList, serviceTypesFont, serviceTypesPosition, getStylesServiceType } from '@/components/settings/styles-output-settings.js'
import AppSettingsFont from './AppSettingsFont.vue'
import InputColor from '@/components/common/InputColor.vue'

export default defineComponent({
  name: 'AppSettingsDialog',
  components: { AppSettingsFont, InputColor },
  data () {
    return {
      showDisplayNr: false,
      darkMode: false,
      availableDisplays: [],
      displays: {},
      backgroundColor: {
        beamer: '',
        livestream: ''
      },
      autoupdate: true,
      newCaptionThemaLong: false,
      songDatabase: '',
      dbCollection: '',
      dbCollections: [''],
      userName: '',
      searchBaseIsLocal: true,
      apiKeyEdit: [],
      vezyWorshipApiToken: '',
      isLoading: false,
      tab: 'settings',
      tabSettings2: 'song',
      apiFunctions: [
        {
          name: 'Inladen versen uit de bijbel vertalingen',
          icon: 'menu_book'
        },
        {
          name: 'Inladen planning / liederen uit planning center online (PCO)',
          icon: 'list'
        },
        {
          name: 'Vertaling & taal splitsen via DeepL',
          icon: 'translate'
        },
        {
          name: 'Zoeken & downloaden liederen via cloud (Algolia)',
          icon: 'img:images/algolia-mark.svg'
        }
      ],
      algoliaTab: 0,
      algoliaIndexId: 0,
      imageFiles,
      osc: {
        enabled: false,
        outAddress: 'localhost',
        outPort: 7000,
        output: {}
      },
      splitSongLines: 4,
      serviceType: 'standaard',
      styles: {},
      stylesKey: 0,
      loading: false
    }
  },
  computed: {
    serviceTypesList () {
      return serviceTypesList
    },
    serviceTypesFont () {
      return serviceTypesFont
    },
    serviceTypesPosition () {
      return serviceTypesPosition
    },
    availableDisplayOptions () {
      return this.availableDisplays.map((display, i) => ({
        value: i,
        label: `Monitor ${i + 1} (${display.size?.width}x${display.size?.height}) ${display.internal ? 'intern' : display.label}`
      }))
    },
    algoliaIndexNames () {
      return algoliaIndexNames
    },
    imageWidth () {
      return `${9 * this.$appSettings.outputRatio}vh`
    },
    imageBgStyle () {
      const style = {}
      if (this.$q.dark.isActive) {
        style.backgroundImage = 'repeating-conic-gradient(#656565 0% 25%, #595959 0% 50%)'
      } else {
        style.backgroundImage = 'repeating-conic-gradient(#fefefe 0% 25%, #eee 0% 50%)'
      }
      style.backgroundSize = '16px 16px'
      style.backgroundBlendMode = 'screen'
      return style
    }
  },
  methods: {
    async show () {
      await this.load()
      this.$refs.dialog.show()
    },
    hide () {
      if (this.tab === 'settings2') this.tab = 'settings'

      if (this.$q.platform.is.electron) {
        if (this.showDisplayNr) {
          // remove display nummer
          this.showDisplayNr = false
          this.toggleShowDisplayNr()
        }
      }
      // this.$refs.dialog.hide() // --> v-close-popup
    },
    async load () {
      if (this.$q.platform.is.electron) {
        this.availableDisplays = await this.$electron.getAllDisplays()
        this.displays = await this.$electron.getConfig('displays') || {}
        this.autoupdate = await this.$electron.getConfig('autoupdate')
        if (this.autoupdate === undefined) this.autoupdate = true
        // image settings load by toolbar on new/open/appsettings start
      }
      this.newCaptionThemaLong = localStorage.getItem('newCaptionThemaLong') === 'true'
      this.backgroundColor.beamer = localStorage.getItem('backgroundColor.beamer') || ''
      this.backgroundColor.livestream = localStorage.getItem('backgroundColor.livestream') || ''
      this.dbCollection = localStorage.getItem('database.collection') || ''
      this.userName = localStorage.getItem('database.userName') || ''
      for (let i = 0; i < this.algoliaIndexNames.length; i++) {
        this.apiKeyEdit.push(localStorage.getItem(this.algoliaIndexNames[i].apiKeyEdit) ? 'is ingesteld' : '')
      }
      this.algoliaIndexId = localStorage.getItem('database.algoliaIndexId') ? parseInt(localStorage.getItem('database.algoliaIndexId')) : 0
      this.algoliaTab = this.algoliaIndexId
      this.searchBaseIsLocal = !(localStorage.getItem('database.searchBase') === 'cloud' || false)
      this.vezyWorshipApiToken = localStorage.getItem('VezyWorshipApiToken') ? 'is ingesteld' : ''
      this.splitSongLines = localStorage.getItem('splitSongLines') ? parseInt(localStorage.getItem('splitSongLines')) : 4
      this.serviceType = localStorage.getItem('serviceType') || 'standaard'
      this.styles = extend(true, {}, stylesDefault, this.$appSettings.parseJson(localStorage.getItem('stylesCustom') || {})),
      this.darkMode = localStorage.getItem('darkMode') === 'true'
      this.osc.enabled = localStorage.getItem('oscEnabled') === 'true'
      this.osc.outAddress = localStorage.getItem('oscOutAddress') || 'localhost'
      this.osc.outPort = parseInt(localStorage.getItem('oscOutPort')) || 7000
      this.osc.output = extend(true, {}, oscOutput, this.$appSettings.parseJson(localStorage.getItem('oscOutput') || {}))
    },
    async save () {
      this.loading = true

      if (this.$q.platform.is.electron) {
        await this.$electron.setConfig('displays', { ...this.displays })
        await this.$electron.setConfig('autoupdate', this.autoupdate)
        await this.$electron.setConfig('oscEnabled', this.osc.enabled) // --> also set in localStorage, this one only for direct start udp at start app.
        if (this.osc.enabled) await this.$electron.udp()
        setPresentationPresetsSettings() // save image handle's or empty
      }
      localStorage.setItem('newCaptionThemaLong', this.newCaptionThemaLong)
      this.$store.newCaptionThemaLong = this.newCaptionThemaLong || false
      localStorage.setItem('backgroundColor.beamer', this.backgroundColor.beamer || '')
      localStorage.setItem('backgroundColor.livestream', this.backgroundColor.livestream || '')
      localStorage.setItem('database.collection', this.dbCollection || '')
      localStorage.setItem('database.userName', this.userName || '')
      for (let i = 0; i < this.algoliaIndexNames.length; i++) {
        if (this.apiKeyEdit[i] !== 'is ingesteld') localStorage.setItem(this.algoliaIndexNames[i].apiKeyEdit, this.apiKeyEdit[i] || '')
      }
      localStorage.setItem('database.algoliaIndexId', this.algoliaIndexId || 0)
      localStorage.setItem('database.searchBase', this.searchBaseIsLocal ? 'local' : 'cloud')
      if (this.vezyWorshipApiToken !== 'is ingesteld') localStorage.setItem('VezyWorshipApiToken', this.vezyWorshipApiToken || '')
      localStorage.setItem('splitSongLines', this.splitSongLines || 4)
      localStorage.setItem('serviceType', this.serviceType || 'standaard')
      localStorage.setItem('stylesCustom', JSON.stringify(this.styles))

      localStorage.setItem('darkMode', this.$q.dark.isActive)

      localStorage.setItem('oscEnabled', this.osc.enabled)
      localStorage.setItem('oscOutAddress', this.osc.outAddress)
      localStorage.setItem('oscOutPort', this.osc.outPort)
      localStorage.setItem('oscOutput', JSON.stringify(this.osc.output))
      this.$store.$patch({
        splitSongLines : this.splitSongLines,
      })
      this.$appSettings.$patch({
        osc : extend(true, {}, this.$appSettings.osc, this.osc),
        serviceType : this.serviceType,
        styles : extend(true, {}, this.$appSettings.styles, this.styles),
        backgroundColor: extend(true, {}, this.$appSettings.backgroundColor, this.backgroundColor)
      })

      this.loading = false

      this.$q.dialog({
        title: '✅ Wijzigingen opgeslagen',
        message: 'Een deel van de wijzigingen worden pas van kracht zodra je de applicatie opnieuw opstart.'
      })

      // close dialog
      this.hide()
      this.$refs.dialog.hide() // --> v-close-popup
      // v-close-popup
    },
    async loadSongDatabase () {
      await this.$fsdb.openSongDatabase(true)
      this.songDatabase = await this.$fsdb.getSongDatabaseSettings()
    },
    resetDbCollections () {
      this.dbCollections = ['']
    },
    async loadCollectionDatabase () {
      if (this.searchBaseIsLocal) {
        this.dbCollections = await this.$fsdb.getCollections(true)
        this.songDatabase = await this.$fsdb.getSongDatabaseSettings()
        return
      }
      this.dbCollections = await getAlgoliaCollections(this.algoliaIndexId) // use default choice of algolia database
    },
    async newSongDatabase () {
      await this.$fsdb.newEmptyDatabase()
      await this.$fsdb.saveSongDatabase(true)
      this.dbCollections = ['']
      this.songDatabase = await this.$fsdb.getSongDatabaseSettings()
    },
    editSongLocalDatabase () {
      this.$store.searchBaseIsLocal = true
      this.$refs.SearchDatabaseDialog.show(true)
    },
    editSongAlgoliaDatabase (indexId = 0) {
      this.$store.searchBaseIsLocal = false
      this.$store.algoliaIndexId = indexId
      this.$refs.SearchDatabaseDialog.show(true)
    },
    async saveAlgoliaDatabase (indexId = 0) {
      this.isLoading = true
      await GetAlgoliaDatabase(indexId)
      this.isLoading = false
    },
    min0 (val) {
      if (typeof val !== 'number') {
        return
      }
      return val >= 0 || 'Minimaal 0'
    },
    openPresentationPresetsSettings (imageFileOutput) {
      openPresentationPresetsSettings(imageFileOutput)
    },
    removePresentationPresetsSettings (imageFileOutput) {
      removePresentationPresetsSettings(imageFileOutput)
    },
    toggleDarkMode () {
      this.$q.dark.toggle()
      this.darkMode = this.$q.dark.isActive
    },
    async toggleShowDisplayNr () {
      if (this.$q.platform.is.electron) {
        this.showDisplayNr = await this.$electron.showDisplaysNr(this.showDisplayNr)
      }
    },
    oscReset () {
      this.osc.output = extend(true, {}, oscOutput)
    },
    oscExportOutput () {
      this.$fs.exportOscConfig(this.osc.output)
    },
    async oscImportOutput () {
      let oscOutputImport = await this.$fs.importOscConfig()
      if (!oscOutputImport) return
      // check if all settings are there
      for (var key in oscOutput) {
        if (!Object.prototype.hasOwnProperty.call(oscOutputImport, key)) {
          oscOutputImport[key] = oscOutput[key]
        }
      }
      // load into ui
      this.osc.output = extend(true, {}, oscOutput, oscOutputImport)
    },
    styleExportOutput () {
      this.$fs.exportStyleConfig(this.styles)
    },
    async styleImportOutput () {
      let stylesImport = await this.$fs.importStyleConfig()
      if (!stylesImport) return
      // check if all settings are there
      this.styles = extend(true, {}, stylesDefault, stylesImport)
      this.stylesKey++
    },
    ChangeServiceTypeStyles () {
      if (this.serviceType !== 'custom') {
        this.tab = 'settings'
      } else {
        this.tab = 'settings2'
      }
      this.stylesKey++
    },
    loadServiceTypeStyles (serviceType) {
      if (serviceType !== 'custom') {
        this.styles = extend(true, {}, stylesDefault, getStylesServiceType(serviceType) || {})
      } else {
        this.styles = extend(true, {}, stylesDefault, this.$appSettings.parseJson(localStorage.getItem('stylesCustom') || {}))
      }
      this.stylesKey++
    },
    updateStoreStyle () {
      this.loading = true

      this.$store.$patch({
        splitSongLines : this.splitSongLines,
      })
      this.$appSettings.$patch({
        serviceType : this.serviceType,
        styles : extend(true, {}, stylesDefault, this.styles)
      })

      this.loading = false
    }
  }
})
</script>

<style scoped>
.q-card {
  min-width: 800px;
}

</style>
