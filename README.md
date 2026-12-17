# Stackholder

Stackholder is a small, responsive inventory web app for remembering where you keep things at home, work, a library, or anywhere else.

## Features

- Search item names, places, rooms, exact spots, and notes.
- Add, edit, and remove items.
- Filter by place and sort by date or name.
- Save the list in the current browser with local storage.
- Use it on mobile or desktop.

## Run locally

Open `index.html` in a modern browser. There is no build step or package installation.

## Data and privacy

Items stay in the browser's local storage on the device where they were entered. They are not sent to Stackholder or synchronized between devices. Clearing browser site data also clears the list. The hosted site contains only the app files; each visitor keeps their own list in their own browser.

## Publish with GitHub Pages

This repository includes a GitHub Actions workflow in `.github/workflows/pages.yml`.

1. Push this folder to a GitHub repository.
2. In the repository, open **Settings → Pages** and set the source to **GitHub Actions**.
3. Push to `main` or start **Publish Stackholder** from the **Actions** tab.
4. Wait for the workflow to finish. The site URL appears under **Settings → Pages** and in the workflow deployment.

GitHub Pages plan and repository visibility requirements depend on the GitHub account. Check the repository's **Settings → Pages** screen for the available options before changing visibility.
