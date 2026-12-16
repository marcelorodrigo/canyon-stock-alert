import { isSizeAvailable } from '../availability';

const inStockHtml = `
<ul class="productConfiguration__optionsList">
  <li class="productConfiguration__optionListItem">
    <button class="productConfiguration__selectVariant productConfiguration__selectVariant--purchasable" data-product-size="2XL">
      <div class="productConfiguration__selectVariantType">2XL</div>
    </button>
  </li>
</ul>`;

const soldOutHtml = `
<ul class="productConfiguration__optionsList">
  <li class="productConfiguration__optionListItem">
    <button class="productConfiguration__selectVariant productConfiguration__selectVariant--unpurchasable" data-product-size="L">
      <div class="productConfiguration__selectVariantType">L</div>
      <span class="sr-only"> Sold out </span>
    </button>
  </li>
</ul>`;

describe('isSizeAvailable', () => {
    it('returns true for a purchasable size', () => {
        expect(isSizeAvailable(inStockHtml, '2XL')).toBe(true);
    });

    it('returns false for a sold out size', () => {
        expect(isSizeAvailable(soldOutHtml, 'L')).toBe(false);
    });

    it('returns false when the button is marked unpurchasable', () => {
        const html = `<li class="productConfiguration__optionListItem">
            <button class="productConfiguration__selectVariant productConfiguration__selectVariant--unpurchasable" data-product-size="L">L</button>
        </li>`;
        expect(isSizeAvailable(html, 'L')).toBe(false);
    });

    it('returns false when the button shows Notify', () => {
        const html = `<li class="productConfiguration__optionListItem">
            <button class="productConfiguration__selectVariant productConfiguration__selectVariant--purchasable" data-product-size="L">L Notify me</button>
        </li>`;
        expect(isSizeAvailable(html, 'L')).toBe(false);
    });

    it('returns null when the size is not in the size picker', () => {
        expect(isSizeAvailable(inStockHtml, 'L')).toBeNull();
    });

    it('ignores geometry table buttons with the same data-product-size', () => {
        const geometry = `<table class="geometryTable"><thead><tr>
            <th class="geometryTable__headingData" data-product-size="L">
                <button class="geometryTable__sizeButton" data-size="L">L</button>
            </th>
        </tr></thead></table>`;
        expect(isSizeAvailable(soldOutHtml + geometry, 'L')).toBe(false);
        expect(isSizeAvailable(geometry, 'L')).toBeNull();
    });
});
