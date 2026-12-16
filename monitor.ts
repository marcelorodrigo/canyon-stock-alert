import { isSizeAvailable } from './availability'

export interface HttpResponse {
    ok: boolean
    status: number
    text(): Promise<string>
}

// Check every URL independently; returns nothing, sends a message per in-stock URL.
export async function checkUrls(
    urls: string[],
    size: string,
    fetchPage: (url: string) => Promise<HttpResponse>,
    sendMessage: (message: string) => Promise<void>,
    log: (message: string) => void
): Promise<void> {
    for (const url of urls) {
        try {
            log('Fetching ' + url)
            const response = await fetchPage(url)
            if (!response.ok) {
                log(`Unexpected response ${response.status} from ${url}`)
                continue
            }
            const html = await response.text()
            const available = isSizeAvailable(html, size)

            if (available === null) {
                log(`Size ${size} not found at ${url}`)
                continue
            }

            if (available) {
                await sendMessage('The wait is over, your bike is in stock! Go to ' + url)
            }
        } catch (error) {
            console.error('There seems to be an error:', error)
        }
    }
}
