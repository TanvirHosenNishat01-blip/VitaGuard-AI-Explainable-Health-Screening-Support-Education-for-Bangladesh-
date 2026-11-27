# Cleveland model loading and serving equivalence

The active Cleveland scaler was fitted with 13 named features while the service passed an unnamed ordered array. The updated service creates a DataFrame with the explicit API feature order. The scaler now checks the expected names. The existing explanation still uses the original input values. No artifact or cutoff was edited.

Three distinct synthetic cases were captured with the original service, including the entire response and explanations. For each case the old array produced the name warning, the updated frame transformed element-for-element identically, and the complete response matched the original capture. The revised checks turn user warnings into exceptions. The concurrent harness cycled through all three cases across 600 calls and checked every response.

Cold application import took 2650.8 ms and the first post-import Cleveland call took 32.2 ms. Model and scaler are loaded during module import. Inference can retry loading on absent artifacts. Concurrency here exercises initialized shared instances. Artifact failure recovery and multiple process cold starts were not load-tested. The DataFrame change addresses feature compatibility. This study did not demonstrate a speed improvement. [Regression verifier](verify.py) · [Timing and working set](load_results.json)
