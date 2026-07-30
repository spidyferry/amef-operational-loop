# Model-Inference Observation

A model result is an Observation, not Evidence or an official outcome. `MODEL_INFERENCE` claims carry Artifact, deployment, and Model Version provenance. Model Confidence is stored in `ObservationClaim.producerConfidence`; it is not Contextual Reliability.

`representedTime` comes from original or explicitly corrected Artifact capture time. Inference time remains inside the original representation and submission/recording timestamps remain separate. `ModelInferenceObservationRecorded` is emitted only after Observation commit.
