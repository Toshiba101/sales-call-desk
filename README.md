# Sales Call Desk

Type the company you're calling and get a briefing card built around what you sell.

Set it up once with your website, your product list, or both. The desk also finds the customers your website names (client logos, case studies) and researches your own competitors. For each company, the card shows straight away whether you have worked with them, what they do, which of your products fit and why, how to open the call, what to ask, recent news, and which of their competitors already work with you.

![Sales Call Desk](docs/screenshot.png)

## Try it

Open `index.html` in a browser and type `Bluefjord Identity`. The demo runs without a server or key, on two fictional companies: an event organiser and a software company.

## Use it for your own company

You need Python 3.10+, an [Anthropic API key](https://console.anthropic.com/) and, for live news, a [Firecrawl key](https://www.firecrawl.dev/).

```bash
pip install -r requirements.txt
cp .env.example .env      # add your keys
python server.py          # open http://127.0.0.1:8001
```

1. **My company:** enter your website and the products you sell.
2. **My list:** paste your call list or CRM export from Excel or Google Sheets. Customers found on your website are added for you.
3. **Call Desk:** type a company name.

## How it works

- `site_reader.py` reads your website, including client-logo labels; the AI model turns it into a short profile: products, customers named on the site, and searches that find your competitors.
- Customers are kept only if their name really appears on a page that was read. Competitors are kept only if they come from a real search result.
- For each company, the server runs two web searches and asks the model for a card.
- The server removes anything it can't trace: products you don't sell, news without a real search result, and competitors that aren't on your list.
- Each card is saved, so a company is researched once. Press Refresh to update it.

Your list, contacts and notes stay in your browser. For research, only company names and your product profile are sent to the server and the AI model.

## Limits

- Sites built only with JavaScript can't be read yet; type your products instead.
- Without a Firecrawl key, cards have no live news and say so.
- `server.py` runs on your own computer. Add login and rate limits before putting it online.

## Tests

```bash
pip install pytest
pytest
```

Built by Mostafa Radwan. All sample companies, people and news are fictional.
