<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  adViewportQuery,
  getAdsenseClientId,
  getAdsenseSlotId,
  isAdsenseEnabled,
  loadAdsenseScript,
  pushAdsenseSlot,
  type AdsensePlacement,
} from '@/lib/googleAdsense'

const props = withDefaults(
  defineProps<{
    placement: AdsensePlacement
    format?: 'auto' | 'horizontal' | 'rectangle' | 'vertical'
    /** `phone` is Android and iOS browsers. `desktop` is the wide layout. */
    viewport?: 'any' | 'phone' | 'desktop'
    testId?: string
  }>(),
  {
    format: 'auto',
    viewport: 'any',
    testId: 'google-ad-slot',
  }
)

const route = useRoute()
const slotRef = ref<HTMLElement | null>(null)
const filled = ref(false)
const instanceKey = ref(0)

const clientId = getAdsenseClientId()
const slotId = getAdsenseSlotId(props.placement)
const enabled = isAdsenseEnabled(props.placement)
const viewportMatches = ref(props.viewport === 'any')
let viewportMedia: MediaQueryList | null = null

function syncViewport() {
  viewportMatches.value = props.viewport === 'any' || Boolean(viewportMedia?.matches)
}

async function requestAd() {
  if (!enabled || !viewportMatches.value || !clientId || !slotId || filled.value) return
  await loadAdsenseScript()
  pushAdsenseSlot()
  filled.value = true
}

onMounted(async () => {
  if (props.viewport !== 'any') {
    viewportMedia = window.matchMedia(adViewportQuery(props.viewport))
    viewportMedia.addEventListener('change', syncViewport)
    syncViewport()
  }
  await nextTick()
  void requestAd()
})

onUnmounted(() => {
  viewportMedia?.removeEventListener('change', syncViewport)
})

watch(
  () => route.fullPath,
  async () => {
    filled.value = false
    instanceKey.value += 1
    await nextTick()
    void requestAd()
  }
)

watch(viewportMatches, async (matches) => {
  if (!matches) {
    filled.value = false
    return
  }
  await nextTick()
  void requestAd()
})
</script>

<template>
  <div
    v-if="enabled && viewportMatches"
    :data-testid="testId"
    class="google-ad-slot flex min-h-[50px] w-full flex-col items-center justify-center overflow-hidden"
  >
    <p class="theme-subtle mb-1 w-full text-center text-[0.65rem] font-semibold uppercase tracking-wide">
      {{ $t('ads.label') }}
    </p>
    <ins
      :key="instanceKey"
      ref="slotRef"
      class="adsbygoogle block w-full"
      style="display: block"
      :data-ad-client="clientId!"
      :data-ad-slot="slotId!"
      :data-ad-format="format"
      data-full-width-responsive="true"
    />
  </div>
</template>