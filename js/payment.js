// Payment page: fill the plan summary from ?plan=&billing=, then confirm on submit.
(function () {
    const PLANS = {
        basic: { name: 'Basic', people: 'Up to 2', monthly: 10 },
        standard: { name: 'Standard', people: 'Up to 3', monthly: 14 },
        premium: { name: 'Premium', people: 'Up to 4', monthly: 17 },
    };

    const params = new URLSearchParams(location.search);
    const plan = PLANS[params.get('plan')] || PLANS.premium;
    const yearly = params.get('billing') === 'year';

    const trialEnds = new Date();
    trialEnds.setDate(trialEnds.getDate() + 7);

    document.getElementById('sum-plan').textContent = plan.name;
    document.getElementById('sum-people').textContent = plan.people;
    document.getElementById('sum-price').textContent = yearly
        ? `$${plan.monthly * 12} / year`
        : `$${plan.monthly} / month`;
    document.getElementById('sum-trial').textContent =
        trialEnds.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

    // Runs only once the browser's own checks (required fields, terms) pass.
    document.getElementById('pay-form').addEventListener('submit', () => {
        alert(`You’ve started your free trial of Hexaview ${plan.name}. Enjoy watching!`);
    });
})();
