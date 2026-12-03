// Plans page: switch prices between monthly and yearly billing.
(function () {
    const buttons = [...document.querySelectorAll('.segmented [data-period]')];
    const prices = [...document.querySelectorAll('.price [data-monthly]')];

    function setPeriod(period) {
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.period === period)));
        prices.forEach((strong) => {
            const monthly = Number(strong.dataset.monthly);
            strong.textContent = `$${period === 'year' ? monthly * 12 : monthly}`;
            strong.nextElementSibling.textContent = `per person / ${period}`;
        });
        document.querySelectorAll('.plan .btn-gold').forEach((a) => {
            const url = new URL(a.href);
            url.searchParams.set('billing', period);
            a.href = url.href;
        });
    }

    buttons.forEach((b) => b.addEventListener('click', () => setPeriod(b.dataset.period)));
})();
