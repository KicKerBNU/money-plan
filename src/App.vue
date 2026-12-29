<template>
  <div :class="reservePhoneAdSpace ? 'pb-28 lg:pb-0' : ''">
    <RouterView />
  </div>
  <PhoneAdBanner v-if="phonePlacement" :placement="phonePlacement" />
  <Toaster />
  <ConfirmModal />
  <PwaUpdatePrompt />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PhoneAdBanner from '@/modules/ads/PhoneAdBanner.vue'
import { isAdsenseEnabled, type AdsensePlacement } from '@/lib/googleAdsense'
import ConfirmModal from '@/utils/components/ConfirmModal.vue'
import PwaUpdatePrompt from '@/utils/components/PwaUpdatePrompt.vue'
import Toaster from '@/utils/components/Toaster.vue'

const route = useRoute()

/** Signed-in screens use the banner in the app nav. Public pages use the phone bar. */
const phonePlacement = computed<AdsensePlacement | null>(() => {
  if (route.path.startsWith('/app')) return null
  if (route.path.startsWith('/login')) return 'login'
  return 'home'
})

const reservePhoneAdSpace = computed(
  () => phonePlacement.value !== null && isAdsenseEnabled(phonePlacement.value),
)
</script>
