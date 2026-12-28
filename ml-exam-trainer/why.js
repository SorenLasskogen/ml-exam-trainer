/* Answers behind “Why?” under each “Try this” task, by figure and in the same order as the tasks. */
window.WHY = {
  fit: [
    'It is degree 2, because the data really follows a curve with one bend. Degree 1 cannot bend, so it misses the pattern. Higher degrees have room to follow the noise in the training points, which does not repeat in new data.',
    'Degree 12 has the lower training error, about 0.28 against 0.84. A more flexible curve can get closer to every training point, including the noise. But its validation error is much higher, so trust degree 2.'],
  kfold: [
    'Yes. With 5 folds, the average error drops from about 3.65 to 1.04, while the spread is about 1.5 and 0.5. Each fold is a different small sample, so the score always varies a bit. A gap clearly larger than that variation is less likely to be luck.'],
  squares: [
    'Each square is the squared miss of one point. The best line makes their total area as small as possible. Least squares can calculate that line directly, so the button can match or beat what you find by hand.',
    'Squaring makes large misses count far more: a miss of 10 costs 100, while a miss of 1 costs 1. The line moves towards the odd point to reduce that one huge square, even if it then fits the other points worse.'],
  bowl: [
    'Each step is the slope times the learning rate. At 0.02 the steps are so small that you are still far away after 20. At 0.4 you arrive quickly. At 0.9 each step jumps past the bottom, but lands a little closer every time. At 1.05 each jump lands further away, so it never arrives.'],
  contour: [
    'Without scaling, the valley is long and narrow. The learning rate has to suit the steep direction, so progress along the flat direction is slow. With scaling, both directions are about equally steep, and the path heads almost straight for the bottom.',
    'With all the data, every step follows the true slope, so the path is smooth. With fewer points, the slope is only an estimate, so the path wobbles. In return each step is much cheaper, which is why mini-batches are the usual compromise. (Unscaled, all data zigzags too, but that comes from large steps across the narrow valley, not from noise.)'],
  biasvar: [
    'It is degree 2, with a total of about 0.13. The truth here is a curve with one bend. Degree 1 is too stiff for it, which gives high bias. Higher degrees gain almost nothing in bias, but their variance keeps growing.',
    'At the ends there are points on only one side to hold the curve in place. A flexible curve can swing up or down there depending on a few noisy points, so the versions disagree most at the edges.'],
  shrink: [
    'Ridge charges for the square of a weight. Once a weight is tiny, making it smaller saves almost nothing, so the push fades and it stops short of zero. Lasso charges for the size itself, so the push stays equally strong all the way down. Weak weights end at exactly zero.',
    'With alpha at 0, the only goal is to fit the training data, so its error is already as low as it can be. A penalty can only make that fit the same or worse. The error on new data can still fall at first, because smaller weights react less to noise. Here Lasso gains more than Ridge, mainly because it removes useless features. With too much alpha, both errors rise.'],
  knn: [
    'With k = 1, a single odd point decides everything near it, so it gets its own island. With 7 or more votes, its neighbours outvote it. That means less variance, but if k gets too high, real detail disappears too.',
    'k-NN learns no rule. It only looks at the stored points nearby. So new points change the answer around them at once, and nowhere far away. With a higher k, you need more added points to win the vote.'],
  logistic: [
    'Log loss looks at the probabilities, not only at right or wrong. Training looks for the position and steepness that give the true classes high probabilities. For logistic regression there is one lowest point, so training finds it reliably.',
    'A steep curve makes nearly every answer almost 0% or 100%. The points on the wrong side are now confidently wrong, and log loss punishes that hard. Accuracy does not change, because the boundary has not moved.'],
  threshold: [
    'Recall falls a lot, because you now say “positive” only when the model is very sure. There are few false alarms left, but most of the real positives are missed. That is the trade-off between precision and recall.',
    'With so few positives, the many negatives dominate accuracy. It is still about 86%, although about 9 in 10 alarms are false. The ROC curve stays about as good, because it looks at each class separately. Precision mixes the two classes, so F1 and the precision-recall curve reveal the problem.'],
  svm: [
    'A low C makes margin violations cheap, so the street is wide and many points lie on or inside its edges. Those are the support vectors. A high C makes violations expensive, so the street narrows and fewer points touch it.',
    'No straight line can separate a ring from the points in its middle. The RBF kernel compares points by how close they are, so the border can curve around the middle group.',
    'A high γ gives each point influence only very close by. The border then forms small islands around single points. Every training point is right, but the shape follows the sample and not the pattern.'],
  bayes: [
    'At 176 cm the height alone points to group B, with about 70%. But if only 10% of people belong to B, there are far more people from A at that height, even though it is less typical for them. B drops to about 21%.',
    'With equal groups the tie is at 173 cm, halfway between the two. If B is rare, you need stronger evidence for it, so the tie moves up. At a prior of 10% it is close to 181 cm. If B is common, the tie moves down.'],
  words: [
    'Naive Bayes multiplies one factor for each word. In this example, “winner” is 20 times as likely in spam and “prize” is 30 times as likely. Two such factors in a row leave almost no doubt.',
    'These words are more common in normal mail, so their factors pull the other way. The chance of spam falls to about 90%, because the other words are still stronger. Treating every word as separate evidence is the “naive” part, and it often makes the model too sure.'],
  trees: [
    'It is depth 4, with an error of about 0.19. A shallower tree has too few steps to follow the pattern. A deeper one gives almost every point its own leaf, so it also learns the noise.',
    'No. It falls and then levels off at about 0.19. Each tree makes its own mistakes, and averaging many of them cancels part of those out. More trees make the average steadier. They do not make the model follow the noise more closely.',
    'It was lowest at about 16 to 20 rounds. Each round corrects what is left of the error. Early rounds fix real mistakes. Later rounds have little left except noise, so training error goes towards zero while the error on new data slowly rises again.'],
  forward: [
    'First comes income, the best single feature. Then distance to sea wins over rooms, although rooms was better alone. Rooms mostly repeats what income already tells the model, while distance adds something new. Building age comes third and adds a little. Then it stops, because no feature adds more than 0.005.'],

  kmeans: [
    'You see two steps repeating. Points join the nearest centre, and centres move to the average of their points. Each step can only lower the inertia or leave it the same, so at some point nothing changes and it stops.',
    'No. k-means only improves from where it starts, so a poor start can end in a poor solution. For example, one centre may be left covering two groups while two centres share another. That is why you run it several times and keep the lowest inertia.'],
  elbow: [
    'Both point to 4. Up to 4, every new centre gets a real group of its own, so inertia drops a lot. After that, new centres only split groups that already belong together. The silhouette score falls then, because neighbouring clusters get too close. With real data the two do not always agree.'],
  gmm: [
    'k-means only compares distances to two centres, so its border cuts across both long groups. The mixture also learns how each group is stretched and tilted, so its clusters can follow the shape.',
    'Between the clouds, both are about equally likely, so the answer is close to 50/50. In the top left or bottom right corner, the density is almost zero, so the point fits neither cloud. That is how a mixture can spot anomalies. The percentages alone would not show it, because they only compare the two clouds.'],
  tree2: [
    'A and B join first, because they are closest to each other. The height of a join is the distance between the groups. A high cut keeps most joins and leaves few clusters. A low cut undoes more of them and leaves many.'],
  cov: [
    'At 0.95. The points then lie close to a line, so if you know one feature, you can guess the other quite well. At 0, knowing one tells you nothing about the other here. PCA uses this: strongly related features can be squeezed into fewer.'],
  pca: [
    'The best direction runs along the length of the cloud, at about 32°. The shadows are most spread out there, so the points are easiest to tell apart. It keeps about 90% of the variance, and it is also the line closest to the points.',
    'It is at a right angle to the best one, at about 122°. That is the thin side of the cloud, where the shadows pile up. It is also exactly the second component, which holds the remaining 10%.'],
  net: [
    'Without hidden neurons there is only one straight border, and XOR has each class in opposite corners. No line can separate that. Four hidden neurons give four lines that the output can combine, so it usually works.',
    'Without an activation, each layer is only a weighted sum. A weighted sum of weighted sums is still one weighted sum, so the whole network behaves like a single neuron and the border stays straight.',
    'Gradient descent only walks downhill from where it starts. From an unlucky start it can get stuck in a poor place, for example when some ReLU neurons output zero for every point and stop learning. Other weights give it another path.'],
  act: [
    'ReLU. Its slope stays at 1 for every positive input. Sigmoid and tanh go flat far from zero, so their slope is almost 0 and very little learning signal gets through. In deep networks this is called the vanishing gradient problem.'],
  dropout: [
    'During training, a new random set of neurons is off for each mini-batch, so no neuron can rely on a particular partner. The knowledge gets spread out, which reduces overfitting. When you use the network, you want its full strength and the same answer every time, so all neurons are on.'],
  conv: [
    'This filter gives plus to the left column and minus to the right. In this figure the shape counts as 1 and the background as 0. So the right edge of the shape, with 1s on the left and 0s on the right, gives a large positive number. The left edge gives a negative one. In an even area plus and minus cancel, so the answer is 0.',
    'Without padding, the 3 × 3 filter has to stay inside the image, so there are fewer places to put it and the map shrinks from 12 to 10. A border of zeros lets the filter sit on the edge pixels too, so with stride 1 the map stays at 12.'],
  pool: [
    'Each pooled value sees only its own 2 × 2 block. If a bright pixel moves but stays inside the block, the result is the same. If it crosses into the next block, both blocks change. After 1 pixel only some have crossed. After 2 pixels all of them have.'],
  auto: [
    'With 0, every output is just the average image. The first few numbers carry the largest differences between digits, so 0 and 7 become readable at 2 or 3. All four are clear somewhere between 4 and 10. After that, each extra number adds only fine detail.',
    'The network has only learned how digits vary. The strange pattern does not fit that, so it cannot be rebuilt and its error stays much higher. Train on normal examples, and a high error then means “this is not like what I know”.',
    'Noise is random and different in every pixel, so most of it does not fit through a narrow gap. The shape of the digit is typical of the training data, so it does. With a much wider bottleneck, more of the noise gets through as well.'],

  iou: [
    'Very exact for 0.9. IoU is shared area divided by total area. A small shift counts twice: the shared part shrinks and the total grows. That is why 0.5 is a common limit, while 0.9 is very strict.',
    'All of the prediction is shared area, but the total is the whole true box. If the prediction covers a fifth of it, IoU is only 0.2. This way a tiny box inside the object does not count as a good answer.'],
  nms: [
    'For example, 0.50 for both. The first rule removes the weak false box. The second removes copies, because boxes on the same object overlap a lot. The two dogs overlap less than that, so both of their best boxes survive.',
    'If the overlap limit is very low, even a little overlap counts as a copy. The two dogs stand close, so the box with the lower confidence is removed, although it was a different dog. This is a real weakness when objects are crowded.'],
  grid: [
    'With large cells, two centres often land in the same cell. A detector with one answer per cell can then report only one of them. Smaller cells separate them again, but there are more cells to calculate and very close objects can still share one.'],
  alias: [
    'At 8 kHz you can only capture tones below 4 kHz. A higher tone changes too fast between two samples. The samples then fit a slower wave just as well, and the computer hears that lower tone instead.',
    'At 32 kHz the limit is 16 kHz, so every tone in this figure is safe. There are now more than two samples for each wave, and no other tone below 16 kHz fits them.'],
  spec: [
    'The single transform looks at the whole clip at once. Both sounds contain 600 Hz and 1,800 Hz, so their peaks look almost the same. It cannot say when each tone was there. The spectrogram repeats the transform for short pieces, so you see the order.',
    'A longer window sees more waves, so it can tell close pitches apart, but it blurs when things happen. A short window shows the timing and blurs the pitch. You cannot have both at their sharpest, so you pick a balance.'],
  trigger: [
    'For example, average the last 2 results and keep the threshold at 0.7. “Stopping” gives only one short spike, and the average pulls it down. The real word stays high for several results in a row, so its average stays high too.',
    'At threshold 0.7, the word is missed from about 11 results on. Too many quiet results are mixed into the average, so it never reaches the threshold. Long before that, a longer average also makes the device react later.'],
  poses: [
    'Frames in the same group have similar angles in all 8 joints, so they look like the same kind of pose. Points close together in the plot are usually similar, but the plot shows only 2 dimensions, so it leaves some differences out.',
    'With 2, walking and waving are mixed because both are upright, which is of little use for searching. With 5, sitting stays whole while walking and waving are split into smaller groups. That could help if the animator wants, say, the two halves of a step.'],
  mock: [
    'Speaking shows gaps that reading hides. If you can explain a term in plain words, you understand it. If you can only repeat it, a follow-up question will show that. So practise the plain version.']
};
