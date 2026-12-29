<script setup lang="ts">
import GoogleAdSlot from '@/modules/ads/GoogleAdSlot.vue'
import type { AdsensePlacement } from '@/lib/googleAdsense'

defineProps<{
  placement: AdsensePlacement
}>()
</script>

<template>
  <!-- Sticky banner for Android and iOS browsers. Desktop uses the in-page slot. -->
  <div
    class="theme-card fixed inset-x-0 bottom-0 z-30 border-t px-3 pt-2 lg:hidden"
    style="padding-bottom: max(0.5rem, env(safe-area-inset-bottom))"
  >
    <GoogleAdSlot :placement="placement" format="horizontal" viewport="phone" test-id="google-ad-phone" />
  </div>
</template>
