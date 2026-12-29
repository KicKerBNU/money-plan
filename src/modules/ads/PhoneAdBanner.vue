<script setup lang="ts">
import GoogleAdSlot from '@/modules/ads/GoogleAdSlot.vue'
import type { AdsensePlacement } from '@/lib/googleAdsense'

withDefaults(
  defineProps<{
    placement: AdsensePlacement
    /** Signed-in screens keep the banner above the mobile dock. */
    aboveDock?: boolean
  }>(),
  { aboveDock: false }
)
</script>

<template>
  <!-- In-flow banner for Android and iOS browsers. Desktop uses the in-page slot. -->
  <div
    class="phone-ad-banner theme-card mx-auto mt-6 w-full max-w-lg px-3 py-2 lg:hidden"
    :class="aboveDock ? 'mb-28' : 'mb-4'"
  >
    <GoogleAdSlot :placement="placement" format="horizontal" viewport="phone" test-id="google-ad-phone" />
  </div>
</template>
