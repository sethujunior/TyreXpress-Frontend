# TyreXpress

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.19.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Product images and catalog

Place new source images in `src/assets/originals/tyres` or `src/assets/originals/rims`, then run:

```bash
python -m pip install -r requirements.txt
python scripts/clean_product_images.py
```

The script trims the lower text band when detected, removes surrounding empty space, and writes
centered WebP images to `src/assets/images/tyres` or `src/assets/images/rim`. Original files stay
untouched in `src/assets/originals`. Check the script output for any images marked for manual crop
review.

Add each product's name, size, price, description, brand, and key features to
`src/app/pages/product-catalog.ts`. Prices and descriptions in the current catalog are editable
indicative entries; verify prices, available sizes, and fitment details before publishing or taking
orders. OCR is intentionally not automated because prices and fitment details cannot be reliably
inferred from product photos.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
