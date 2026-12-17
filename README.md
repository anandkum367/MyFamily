# MyFamily

A family portal for documents, important dates, health records, BP and sugar readings and monthly expenses.
There is no server: the app runs in the browser and keeps each family's records as JSON files in a folder in
the family's own Google Drive (OneDrive support is coming).

- `index.html`: the app (sign-in screen and all sections)
- `js/google.js`: Google sign-in and Drive file calls
- `js/store.js`: small document store on top of Drive files
- `js/shell.js`: sign-in, families, roles (Admin, Super User, Member) and user management
- `js/tracker.js`, `js/family.js`: the money tracker and the family sections
- `privacy.html`, `terms.html`: policy pages linked from the Google consent screen

Hosted with GitHub Pages at https://anandkum367.github.io/MyFamily/
