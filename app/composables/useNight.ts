// Follows the system setting until the visitor chooses.
export function useNight() {
  const night = useState('night', () => false)

  onMounted(() => {
    const chosen = document.documentElement.dataset.theme
    night.value = chosen ? chosen === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  })

  function toggle() {
    night.value = !night.value
    document.documentElement.dataset.theme = night.value ? 'dark' : 'light'
  }

  return { night, toggle }
}
