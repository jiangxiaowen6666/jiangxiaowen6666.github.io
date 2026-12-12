const params = new URLSearchParams(location.search)
export const comparing = params.get('debug') === '1'
export const playEdition = params.get('edition') !== 'classic'

export function editionLink(play: boolean, section: string) {
  const url = new URL(location.href)
  url.searchParams.set('edition', play ? 'play' : 'classic')
  url.searchParams.delete('intro')
  url.hash = section
  return url.href
}
