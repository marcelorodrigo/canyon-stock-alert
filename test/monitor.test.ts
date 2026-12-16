import { checkUrls } from '../monitor';

const inStockHtml = `<li class="productConfiguration__optionListItem">
    <button class="productConfiguration__selectVariant productConfiguration__selectVariant--purchasable" data-product-size="L">L</button>
</li>`;

const soldOutHtml = `<li class="productConfiguration__optionListItem">
    <button class="productConfiguration__selectVariant productConfiguration__selectVariant--unpurchasable" data-product-size="L">L <span class="sr-only"> Sold out </span></button>
</li>`;

const response = (body: string, ok = true, status = 200) => async () => ({
    ok,
    status,
    text: async () => body,
});

describe('checkUrls', () => {
    it('does not leak an in-stock result to later URLs', async () => {
        const pages: Record<string, string> = {
            'https://a.test': inStockHtml,
            'https://b.test': soldOutHtml,
        };
        const sent: string[] = [];
        const logs: string[] = [];

        await checkUrls(
            ['https://a.test', 'https://b.test'],
            'L',
            async (url) => ({ ok: true, status: 200, text: async () => pages[url] }),
            async (message) => { sent.push(message); },
            (message) => { logs.push(message); },
        );

        expect(sent).toEqual(['The wait is over, your bike is in stock! Go to https://a.test']);
        expect(logs).toHaveLength(2);
    });

    it('skips a URL with a non-OK response', async () => {
        const sent: string[] = [];
        const logs: string[] = [];

        await checkUrls(
            ['https://a.test'],
            'L',
            response('Not found', false, 404),
            async (message) => { sent.push(message); },
            (message) => { logs.push(message); },
        );

        expect(sent).toEqual([]);
        expect(logs).toContain('Unexpected response 404 from https://a.test');
    });

    it('logs and does not alert when the size is missing', async () => {
        const sent: string[] = [];
        const logs: string[] = [];
        const noSizeHtml = `<li class="productConfiguration__optionListItem">
            <button class="productConfiguration__selectVariant productConfiguration__selectVariant--purchasable" data-product-size="2XL">2XL</button>
        </li>`;

        await checkUrls(
            ['https://a.test'],
            'L',
            response(noSizeHtml),
            async (message) => { sent.push(message); },
            (message) => { logs.push(message); },
        );

        expect(sent).toEqual([]);
        expect(logs).toContain('Size L not found at https://a.test');
    });
});
