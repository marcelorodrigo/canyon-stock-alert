import { JSDOM } from 'jsdom'

// Returns null when the size is not offered on this page.
export function isSizeAvailable(html: string, size: string): boolean | null {
    const { document } = new JSDOM(html).window
    const element = document.querySelector(
        `.productConfiguration__optionListItem .productConfiguration__selectVariant[data-product-size="${size}"]`
    )

    if (!element) {
        return null
    }

    const isUnpurchasable = element.classList.contains('productConfiguration__selectVariant--unpurchasable')
    const label = element.textContent ?? ''
    return !isUnpurchasable && !/sold\s*out|notify me/i.test(label)
}
