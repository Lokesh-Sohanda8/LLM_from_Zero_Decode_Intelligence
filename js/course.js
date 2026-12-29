/* The whole course outline. The sidebar, home page and Next buttons are all built from this. */
const COURSE = [
  {
    title: "Start here", about: "What a chatbot does, and the few ideas everything else rests on. No math, no code.", lessons: [
      "What happens when you message a chatbot", "Computers, data and programs", "Rules or examples?", "Models and their dials", "Training and using", "The AI family tree"]
  },
  {
    title: "The math you need first", about: "Four small ideas: reading symbols, vectors, dot products and matrices.", lessons: [
      "How to read math symbols", "Vectors: lists of numbers", "Dot product: how well two lists match", "Matrices: many dot products at once"]
  },
  {
    title: "Neural networks", about: "Build one from a single neuron, then watch it learn from its mistakes.", lessons: [
      "One neuron", "Activation functions", "Layers and deep learning", "Loss: measuring mistakes", "Gradient descent", "Backpropagation", "The training loop and overfitting"]
  },
  {
    title: "Turning language into numbers", about: "Tokens, embeddings and word order.", lessons: [
      "Why language is hard for computers", "Before Transformers", "Tokenization", "Token IDs", "Embeddings", "Similarity between words", "Word order and position"]
  },
  {
    title: "Attention", about: "How words in a sentence share information.", lessons: [
      "Probability and softmax", "Why attention is needed", "Self-attention", "Query, Key and Value", "The attention formula", "Attention by hand", "Causal masking", "Multi-head attention"]
  },
  {
    title: "The Transformer", about: "All the pieces, assembled into one machine.", lessons: [
      "Feed-forward network", "Residual connections", "Layer normalization", "One complete block", "Stacking blocks", "Encoder and decoder", "The full pipeline"]
  },
  {
    title: "Generating text", about: "How a model writes, one token at a time.", lessons: [
      "Predicting the next token", "One token at a time", "Temperature, top-k and top-p", "The context window", "KV cache"]
  },
  {
    title: "Training an LLM", about: "From raw text to a helpful assistant.", lessons: [
      "Training on text", "Logarithms and cross-entropy", "Data, parameters and scale", "Fine-tuning", "Alignment: RLHF and DPO", "How LLMs are evaluated"]
  },
  {
    title: "Using LLMs", about: "Prompts, limits, RAG, tools and agents.", lessons: [
      "Prompting", "Hallucinations and limits", "RAG", "Tool calling", "Agents", "The complete application"]
  },
  {
    title: "Build one", about: "Write a tiny GPT and understand every line.", lessons: [
      "A next-word counter", "A tiny GPT, line by line", "Where to go next"]
  }
];
/* Number the lessons 1, 2, 3 ... across the whole course */
let _n = 0;
/* Names used in the web address: folder name, then one name per lesson in order */
const NAMES = [
  ["start-here", "how-chatbots-work computers-and-data rules-or-examples models training-and-using ai-family-tree"],
  ["math-basics", "math-symbols vectors dot-product matrices"],
  ["neural-networks", "neuron activation-functions layers loss gradient-descent backpropagation overfitting"],
  ["language-to-numbers", "why-language-is-hard before-transformers tokenization token-ids embeddings word-similarity word-order"],
  ["attention", "softmax why-attention self-attention query-key-value attention-formula attention-by-hand causal-masking multi-head-attention"],
  ["transformer", "feed-forward residual-connections layer-normalization transformer-block stacking-blocks encoder-decoder full-pipeline"],
  ["generating-text", "next-token one-token-at-a-time temperature context-window kv-cache"],
  ["training", "training-on-text cross-entropy scale fine-tuning alignment evaluation"],
  ["using-llms", "prompting hallucinations rag tool-calling agents complete-application"],
  ["build-one", "word-counter tiny-gpt where-next"]
];
COURSE.forEach((p,i) => { p.n = i+1; p.url = NAMES[i][0]; p.lessons = p.lessons.map((title,j) => ({ n: ++_n, title, part: i+1, slug: NAMES[i][1].split(" ")[j] })); });
const LESSONS = COURSE.flatMap(p => p.lessons);
