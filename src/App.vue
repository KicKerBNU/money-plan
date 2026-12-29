<template>
  <RouterView />
  <PhoneAdBanner v-if="phonePlacement" :placement="phonePlacement" :above-dock="phonePlacement === 'app'" />
  <Toaster />
  <ConfirmModal />
  <PwaUpdatePrompt />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PhoneAdBanner from '@/modules/ads/PhoneAdBanner.vue'
import type { AdsensePlacement } from '@/lib/googleAdsense'
import ConfirmModal from '@/utils/components/ConfirmModal.vue'
import PwaUpdatePrompt from '@/utils/components/PwaUpdatePrompt.vue'
import Toaster from '@/utils/components/Toaster.vue'

const route = useRoute()

/** Login stays clear so the form is usable. Other phone screens get an in-flow banner. */
const phonePlacement = computed<AdsensePlacement | null>(() => {
  if (route.path.startsWith('/login')) return null
  if (route.path.startsWith('/app')) return 'app'
  return 'home'
})
</script>
