import { ref } from 'vue'

export type BannerType = 'info' | 'success' | 'warning' | 'error'

export interface BannerCallback {
  func: () => void | Promise<void>
  label: string
}

interface Banner {
  message: string
  type: BannerType
  callback: BannerCallback | null
}

const banner = ref<Banner | null>(null)

const priorities: Record<BannerType, number> = {
  info: 0,
  success: 1,
  warning: 2,
  error: 3,
}

function setBanner(
  message: string,
  type: BannerType = 'info',
  callback: BannerCallback | null = null,
): void {
  if (banner.value && priorities[type] < priorities[banner.value.type]) {
    return
  }

  banner.value = {
    message,
    type,
    callback,
  }
}

function dismissBanner(): void {
  banner.value = null
}

export function useBanner() {
  return {
    banner,
    setBanner,
    dismissBanner,
  }
}
