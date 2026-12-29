/* “Read more” links under each section. One list for each lesson, one entry for each section, in order. */
{
  const sk = 'https://scikit-learn.org/stable/', mlu = 'https://mlu-explain.github.io/', g = 'https://developers.google.com/machine-learning/crash-course/', w = 'https://en.wikipedia.org/wiki/';
  const GM = 'https://scikit-learn.org/stable/modules/';
  window.LINKS = {
    learning: [
      [['https://developers.google.com/machine-learning/intro-to-ml/what-is-ml', 'Google: What is machine learning?']],
      [[g + 'overfitting/overfitting', 'Google: Overfitting'], [sk + 'auto_examples/model_selection/plot_underfitting_overfitting.html', 'scikit-learn: Underfitting and overfitting']],
      [[mlu + 'cross-validation/', 'MLU-Explain: Cross-validation'], [mlu + 'train-test-validation/', 'MLU-Explain: Train, test and validation sets']]],
    linear: [
      [[mlu + 'linear-regression/', 'MLU-Explain: Linear regression'], [GM + 'linear_model.html#ordinary-least-squares', 'scikit-learn: Ordinary least squares']],
      [[g + 'linear-regression/loss', 'Google: Loss'], [GM + 'model_evaluation.html#regression-metrics', 'scikit-learn: Regression metrics']],
      [[GM + 'linear_model.html#polynomial-regression-extending-linear-models-with-basis-functions', 'scikit-learn: Polynomial regression']]],
    descent: [
      [[g + 'linear-regression/gradient-descent', 'Google: Gradient descent'], ['https://www.3blue1brown.com/lessons/gradient-descent', '3Blue1Brown: Gradient descent']],
      [[g + 'numerical-data/normalization', 'Google: Normalisation'], [g + 'linear-regression/hyperparameters', 'Google: Learning rate and batch size'], [sk + 'auto_examples/preprocessing/plot_scaling_importance.html', 'scikit-learn: Why scaling matters']]],
    regularisation: [
      [[mlu + 'bias-variance/', 'MLU-Explain: The bias-variance trade-off']],
      [[GM + 'linear_model.html#ridge-regression-and-classification', 'scikit-learn: Ridge'], [GM + 'linear_model.html#lasso', 'scikit-learn: Lasso']],
      [[w + 'Early_stopping', 'Wikipedia: Early stopping']]],
    classifiers: [
      [[GM + 'neighbors.html', 'scikit-learn: Nearest neighbours']],
      [[mlu + 'logistic-regression/', 'MLU-Explain: Logistic regression'], [g + 'logistic-regression/loss-regularization', 'Google: Log loss']],
      [[g + 'neural-networks/multi-class', 'Google: Multi-class classification and softmax']]],
    metrics: [
      [[mlu + 'precision-recall/', 'MLU-Explain: Precision and recall'], [mlu + 'roc-auc/', 'MLU-Explain: ROC and AUC']],
      [[g + 'classification/accuracy-precision-recall', 'Google: Accuracy, precision and recall']],
      [[GM + 'model_evaluation.html#confusion-matrix', 'scikit-learn: Confusion matrix']]],
    svm: [
      [[GM + 'svm.html', 'scikit-learn: Support vector machines']],
      [[sk + 'auto_examples/svm/plot_rbf_parameters.html', 'scikit-learn: What γ and C do'], [w + 'Kernel_method', 'Wikipedia: Kernel method']]],
    bayes: [
      [['https://www.3blue1brown.com/lessons/bayes-theorem', '3Blue1Brown: Bayes’ theorem'], ['https://seeing-theory.brown.edu/bayesian-inference/index.html', 'Seeing Theory: Bayesian inference']],
      [[GM + 'naive_bayes.html', 'scikit-learn: Naive Bayes']]],
    ensembles: [
      [[mlu + 'decision-tree/', 'MLU-Explain: Decision trees'], [mlu + 'random-forest/', 'MLU-Explain: Random forest'], ['https://developers.google.com/machine-learning/decision-forests/intro-to-gbdt', 'Google: Gradient boosted trees']],
      [[GM + 'ensemble.html', 'scikit-learn: Ensembles']]],
    features: [
      [[GM + 'feature_selection.html#sequential-feature-selection', 'scikit-learn: Sequential feature selection']],
      [[GM + 'feature_selection.html', 'scikit-learn: Feature selection']]],
    kmeans: [
      [['https://www.naftaliharris.com/blog/visualizing-k-means-clustering/', 'Naftali Harris: Visualising k-means'], [GM + 'clustering.html#k-means', 'scikit-learn: k-means']],
      [[sk + 'auto_examples/cluster/plot_kmeans_silhouette_analysis.html', 'scikit-learn: Choosing k with silhouettes']],
      [[sk + 'auto_examples/cluster/plot_kmeans_assumptions.html', 'scikit-learn: When k-means fails'], ['https://docs.opencv.org/4.x/d1/d5c/tutorial_py_kmeans_opencv.html', 'OpenCV: Reducing colours with k-means']]],
    mixtures: [
      [[GM + 'mixture.html', 'scikit-learn: Gaussian mixture models']],
      [[GM + 'clustering.html#hierarchical-clustering', 'scikit-learn: Hierarchical clustering']],
      [[sk + 'auto_examples/cluster/plot_cluster_comparison.html', 'scikit-learn: Clustering methods compared']]],
    pca: [
      [[w + 'Covariance_matrix', 'Wikipedia: Covariance matrix']],
      [['https://setosa.io/ev/principal-component-analysis/', 'Setosa: PCA explained visually'], [GM + 'decomposition.html#principal-component-analysis-pca', 'scikit-learn: PCA']],
      [[w + 'Curse_of_dimensionality', 'Wikipedia: Curse of dimensionality']],
      [['https://distill.pub/2016/misread-tsne/', 'Distill: How to use t-SNE effectively']]],
    neurons: [
      [['https://playground.tensorflow.org/', 'TensorFlow Playground'], [mlu + 'neural-networks/', 'MLU-Explain: Neural networks']],
      [[g + 'neural-networks/activation-functions', 'Google: Activation functions']],
      [['https://www.3blue1brown.com/lessons/backpropagation', '3Blue1Brown: Backpropagation'], [g + 'neural-networks/backpropagation', 'Google: Backpropagation']]],
    training: [
      [['https://keras.io/api/layers/regularization_layers/dropout/', 'Keras: Dropout layer']],
      [['https://www.tensorflow.org/tutorials/keras/overfit_and_underfit', 'TensorFlow: Overfit and underfit'], ['https://www.tensorflow.org/tutorials/images/data_augmentation', 'TensorFlow: Data augmentation']]],
    cnn: [
      [['https://setosa.io/ev/image-kernels/', 'Setosa: Image kernels'], ['https://poloclub.github.io/cnn-explainer/', 'CNN Explainer']],
      [['https://keras.io/api/layers/pooling_layers/max_pooling2d/', 'Keras: Max pooling']],
      [['https://www.tensorflow.org/tutorials/images/cnn', 'TensorFlow: Build a CNN'], ['https://distill.pub/2017/feature-visualization/', 'Distill: What layers look for']],
      [['https://keras.io/guides/transfer_learning/', 'Keras: Transfer learning and fine-tuning']]],
    autoencoders: [
      [['https://www.tensorflow.org/tutorials/generative/autoencoder', 'TensorFlow: Intro to autoencoders']],
      [['https://www.tensorflow.org/tutorials/generative/cvae', 'TensorFlow: Variational autoencoder']]],
    detection: [
      [[w + 'Jaccard_index', 'Wikipedia: Jaccard index, another name for IoU']],
      [['https://docs.pytorch.org/vision/stable/generated/torchvision.ops.nms.html', 'PyTorch: Non-maximum suppression']],
      [['https://docs.edgeimpulse.com/tutorials/end-to-end/object-detection-centroids', 'Edge Impulse: Object detection with centroids'], ['https://arxiv.org/abs/1506.02640', 'The original YOLO paper']],
      [['https://docs.ultralytics.com/guides/yolo-performance-metrics', 'Ultralytics: mAP and IoU explained'], [w + 'Object_detection', 'Wikipedia: Object detection']]],
    audio: [
      [[w + 'Nyquist%E2%80%93Shannon_sampling_theorem', 'Wikipedia: Sampling theorem'], [w + 'Aliasing', 'Wikipedia: Aliasing']],
      [['https://www.tensorflow.org/tutorials/audio/simple_audio', 'TensorFlow: Recognising spoken words'], ['https://www.3blue1brown.com/lessons/fourier-transforms', '3Blue1Brown: The Fourier transform']],
      [[w + 'Mel-frequency_cepstrum', 'Wikipedia: Mel-frequency cepstrum']],
      [['https://docs.edgeimpulse.com/tutorials/end-to-end/keyword-spotting', 'Edge Impulse: Keyword spotting'], [w + 'Keyword_spotting', 'Wikipedia: Keyword spotting']]],
    media: [
      [[w + 'Motion_capture', 'Wikipedia: Motion capture'], [GM + 'preprocessing.html#standardization-or-mean-removal-and-variance-scaling', 'scikit-learn: Standardising features']],
      [[sk + 'auto_examples/applications/plot_cyclical_feature_engineering.html#trigonometric-features', 'scikit-learn: Values that wrap around']],
      [['https://experiments.withgoogle.com/experiments', 'Google: Experiments gallery for ideas']]],
    rehearsal: [
      [['https://developers.google.com/machine-learning/glossary', 'Google: Machine learning glossary']],
      [[sk + 'machine_learning_map.html', 'scikit-learn: Choosing the right method']],
      [[GM + 'model_evaluation.html', 'scikit-learn: Metrics and scoring']]]
  };
}
