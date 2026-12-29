# Machine learning exam trainer

An interactive website for learning the basics of machine learning. It has 21 short lessons with figures you can move, tasks with explained answers, speaking questions for an oral exam, and quizzes.

The lessons cover regression, classification, regularisation, metrics, SVMs, naive Bayes, tree ensembles, feature selection, clustering, PCA, neural networks, CNNs, autoencoders, object detection and audio.

## Run it

It is plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser, or host the folder as it is, for example with GitHub Pages.

## Progress

Quiz answers and self-ratings are saved in each visitor's own browser with `localStorage`. Nothing is sent to a server. The choice of light or dark mode is saved the same way. Clearing the browser's site data removes both.

## Files

| File | Contents |
| --- | --- |
| `lessons1.js`, `lessons2.js`, `lessons3.js` | Lessons, speaking questions and quizzes |
| `why.js` | Answers to the "Try this" tasks |
| `examples.js` | The example in each section |
| `terms.js` | Explanations of the bold words |
| `links.js` | "Read more" links |
| `viz1.js`, `viz2.js`, `viz3.js` | Interactive figures |
| `ml.js`, `ml2.js`, `ml3.js` | Small versions of the algorithms |
| `app.js`, `ui.js`, `style.css` | Pages, saved progress, controls and design |

## Credits

- The idea of learning through interactive figures is inspired by [MLU-Explain](https://mlu-explain.github.io/).
- Quiz questions marked "Based on Microsoft's quiz" are adapted from [ML-For-Beginners](https://github.com/microsoft/ML-For-Beginners) and [AI-For-Beginners](https://github.com/microsoft/AI-For-Beginners), MIT License. See `THIRD-PARTY-NOTICES.md`.
- Fonts: Atkinson Hyperlegible and Familjen Grotesk, SIL Open Font License 1.1. The licences are in `fonts/`.

The site was made with help from AI. Check anything important against the linked sources.
