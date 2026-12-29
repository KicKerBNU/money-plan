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
const filled = ref(false)
const requesting = ref(false)
const instanceKey = ref(0)
const slotRoot = ref<HTMLElement | null>(null)
let requestGeneration = 0

const clientId = getAdsenseClientId()
const slotId = getAdsenseSlotId(props.placement)
const enabled = isAdsenseEnabled(props.placement)
const viewportMatches = ref(props.viewport === 'any')
let viewportMedia: MediaQueryList | null = null

function syncViewport() {
  viewportMatches.value = props.viewport === 'any' || Boolean(viewportMedia?.matches)
}

function slotAlreadyFilled(): boolean {
  const ins = slotRoot.value?.querySelector('ins.adsbygoogle')
  return Boolean(ins?.getAttribute('data-adsbygoogle-status'))
}

async function requestAd() {
  if (!enabled || !viewportMatches.value || !clientId || !slotId || filled.value || requesting.value) {
    return
  }
  requesting.value = true
  const generation = requestGeneration
  try {
    await nextTick()
    if (generation !== requestGeneration) return
    if (slotAlreadyFilled()) {
      filled.value = true
      return
    }
    await loadAdsenseScript()
    if (generation !== requestGeneration) return
    if (slotAlreadyFilled()) {
      filled.value = true
      return
    }
    pushAdsenseSlot()
    filled.value = true
  } finally {
    if (generation === requestGeneration) requesting.value = false
  }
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
    requestGeneration += 1
    filled.value = false
    requesting.value = false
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
    ref="slotRoot"
    :data-testid="testId"
    class="google-ad-slot flex min-h-[50px] w-full flex-col items-center justify-center overflow-hidden"
  >
    <p class="theme-subtle mb-1 w-full text-center text-[0.65rem] font-semibold uppercase tracking-wide">
      {{ $t('ads.label') }}
    </p>
    <ins
      :key="instanceKey"
      class="adsbygoogle block w-full"
      style="display: block"
      :data-ad-client="clientId!"
      :data-ad-slot="slotId!"
      :data-ad-format="format"
      data-full-width-responsive="true"
    />
  </div>
</template>