# Figma audit: what to fix first

The layouts are built well: about 9 of 10 frames already use auto layout. What costs time is that the file is organised for someone who already knows it.

Read from the Demoshop copy on 25 and 26 December 2026. The numbers are counted. The order is our suggestion: first what makes the shop wrong or stops the move to PrimeNG, then what costs time, then tidiness.

## 1. Fix first

| Issue | What we found | Impact | Do this |
|---|---|---|---|
| **Parts from other files** | 67 of 433 component sources are deleted. 267 buttons come from another library, next to 1,197 from this file | A change to the main component does not reach them, and each source has to be replaced on its own | [Token Bridge](/plugins/token-bridge/), tab External |
| **Finished and old work look the same** | Four pages are called “Page”. 9 archived parts are still in use, one of them 50 times | The coder may build an old version | Put a [label](/plugins/file-audit/#labels-in-front-of-a-name) in front of each page and component. Replace archived parts that are still used |
| **Colors without a meaning** | Only 15 of 283 variables point to another one. The rest are raw values | The name does not say what a color is for, so the coder picks one by eye, and a new main color has to be changed in many places | Decide what each color is for in [File Audit](/plugins/file-audit/), step 2. Then link with Token Bridge, tab Scan |
| **Settings without a name** | 24 components have a setting called “Property 1”. None of the 360 components has a description | The coder has to guess or ask, for every component | Use PrimeNG’s names: `size`, `severity`, `disabled`. Write three lines: name in code, PrimeNG part, when to use it |

## 2. Then these

| Issue | What we found | Impact | Do this |
|---|---|---|---|
| **Several versions of one part** | The cart line has four versions, used 76, 39 and 14 times; one was not counted. The code has one part with three variants. The plugin also found 56 pairs that are at least half the same; none is identical | Every change is made several times, and the versions drift apart | Decide which one stays. Make real differences variants. Do not merge pairs without looking |
| **Text sizes not linked** | 1 of 91 text styles uses a variable | A new font or size means changing 90 styles by hand | Keep the sizes the shop uses, and link those styles |
| **Variants instead of settings** | 129 of 235 library components have only variants. The MDB button has 842 | Slow to use, and a new icon or text needs a new variant | Variants for look and size. Settings for text, icon, and showing or hiding a part |

## 3. When there is time

| Issue | What we found | Impact | Do this |
|---|---|---|---|
| **Layer names** | 31% of the frames in the library have names like “Frame 12”. 852 are plain groups | Hard to find things. The design itself is not affected | Name what you touch. Do not rename everything at once |
| **Numbers as names** | Navbar 1 to 18, Footer 1 to 5. 10 of the numbered navbars are not used | Nobody knows which one is right | Say what differs, and archive the unused ones |
| **Unused components** | 120 of 400 | A longer list to search | Archive, do not delete: another file may use them |
| **Variables offered everywhere** | All 283 show up for every property | Easy to pick a wrong one | Limit each to its job, such as text color or gap |
| **Too much on one page** | 235 components on the library page | Slow to open and to search | One page for each family of components |

## Where to start: the Cart page

It is small, customers need it to buy, and it is quick to finish. Use what you learn there on the next page.

| Page | Frames and groups | Names like “Frame 12” | Frames without auto layout | Components |
|---|---|---|---|---|
| **Cart** | 407 | 66 (16%) | 20 of 180 | 3 |
| Product catalog | 419 | 53 (13%) | 26 of 179 | 3 |
| Component library | 4,978 | 1,545 (31%) | 198 of 2,541 | 235 |
| MDB components | 15,285 | 576 (4%) | 356 of 4,158 | 119 |

Do not clean up the MDB page: it goes to the archive when its parts are replaced.

## Not measured yet

- **Missing states**, such as disabled or error. File Audit can check one component at a time.
- How many colors and spacings on the screens are typed in by hand.
- All other pages of the file. The counts for names and frames come from the four pages above.

## A better order for the file

```
1  Foundations       colors, type, spacing, corners, with PrimeNG's names
2  Base components   button, input, dialog: one page per family
3  Shop components   product card, cart line, filters
4  Shop screens      use 1 to 3, no components of their own
5  Archive           MDB and old versions, only to look at
```
