import { ref } from 'vue'

export type BannerType = 'basic' | 'info' | 'success' | 'warning' | 'error'

export interface BannerCallback {
  func: () => void | Promise<void>
  label: string
}

interface Banner {
  id: string
  message: string
  type: BannerType
  callback: BannerCallback | null
}

const banner = ref<Banner | null>(null)
const holdedBanners = ref<Banner[]>([])

function setBanner(
  message: string,
  type: BannerType = 'basic',
  callback: BannerCallback | null = null,
): string {
  if (banner.value) {
    holdedBanners.value.push(banner.value)
  }

  banner.value = {
    id: crypto.randomUUID(),
    message,
    type,
    callback,
  }

  return banner.value.id
}

function dismissBanner(id: string): void {
  if (banner.value?.id === id) {
    banner.value = holdedBanners.value.pop() ?? null
    return
  }

  const index = holdedBanners.value.findIndex((banner) => banner.id === id)
  if (index !== -1) {
    holdedBanners.value.splice(index, 1)
  }
}

export function useBanner() {
  return {
    banner,
    setBanner,
    dismissBanner,
  }
}
