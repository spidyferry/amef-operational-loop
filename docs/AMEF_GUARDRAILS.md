# AMEF Guardrails — ParkEase Reference Implementation

Dokumen ini berisi aturan non-negotiable yang wajib dipatuhi oleh semua tahap pengembangan ParkEase AMEF Reference Implementation. Pelanggaran terhadap aturan ini berarti implementasi cacat dan tidak boleh dianggap selesai.

## 1. Representasi AMEF

Hanya ada **empat foundational AMEF representations**:

1. **Observation**
2. **Evidence**
3. **Estimate**
4. **Knowledge**

Record seperti Qualification Record, Evaluation Result, Reasoning Episode, Sufficiency Result, Human Task, Validation Record, Quarantine Case, Reward Record, Snapshot, Dataset, Configuration, Audit Event, dan Current Status adalah **supporting records** atau **external workflow records**. Jangan mengklasifikasikannya sebagai foundational AMEF representations.

## 2. Proses AMEF

Hanya ada **empat AMEF processes**:

1. **Qualification**
2. **Evaluation**
3. **Reasoning**
4. **Learning**

Technical Intake terjadi sebelum Qualification dan berada di luar empat proses AMEF.

**Bukan proses AMEF tambahan:**

- Validation
- Human-in-the-Loop
- Quarantine
- Reward
- Publication
- Dataset creation
- Model training
- Decision
- Action

## 3. Aturan Observation

- Semua klaim kondisi fisik harus masuk melalui Observation.
- Observation harus **immutable** setelah dibentuk.
- Correction harus membuat Observation **baru**.
- Original Observation tidak boleh diubah.
- Withdrawal tidak menghapus sejarah Observation.

## 4. Aturan Evidence

- Evidence hanya dapat dibentuk oleh **Qualification yang berhasil**.
- External client tidak boleh membuat Evidence secara langsung.
- Model tidak boleh membuat Evidence secara langsung.
- Human Response tidak boleh menjadi Evidence secara langsung.
- Evaluation tidak boleh memodifikasi Evidence.
- Evidence tidak memiliki **permanent final weight**.

## 5. Aturan Evaluation

- Evaluation bersifat **context-specific**.
- Producer Confidence berbeda dari Contextual Reliability.
- Potential Influence dihasilkan oleh Evaluation.
- Freshness dihitung dari **represented physical-condition time**, bukan submission time.
- Conflict tidak otomatis berarti salah satu sumber berbohong.
- Separate Evidence identity tidak otomatis berarti independent information.

## 6. Aturan Reasoning

- Current Evidence bersifat **episode-specific**.
- Reasoning harus memiliki **frozen basis**.
- Effective Contribution hanya dihitung dalam Reasoning.
- Sufficiency hanya dinilai dalam Reasoning.
- Satu completed Reasoning Episode menghasilkan tepat satu:
  - **Estimate**; atau
  - **Safe Abstention**.
- Technical failure menghasilkan **neither Estimate nor Safe Abstention**.
- Publication tidak boleh melakukan **hidden fusion** atau **hidden Reasoning**.

## 7. Candidate State

Candidate State hanya:

- **S1**
- **S2**
- **S3**
- **S4**

### Initial Reference Configuration

| State | Occupancy Ratio Range                   |
| ----- | --------------------------------------- |
| S1    | 0 sampai 0.30 inklusif                  |
| S2    | lebih dari 0.30 sampai 0.85 inklusif    |
| S3    | lebih dari 0.85 sampai kurang dari 1.00 |
| S4    | 1.00 atau lebih                         |

Occupancy Ratio dapat lebih besar dari 1.00.

**Tidak ada S5.**

## 8. Safe Abstention

Safe Abstention:

- **bukan** Candidate State;
- **bukan** S5;
- **bukan** Closed;
- **bukan** zero occupancy;
- **bukan** no record;
- **bukan** technical failure.

UI boleh menampilkan Safe Abstention sebagai **Unavailable**.

## 9. Operational Mode

Operational Mode harus **terpisah** dari Candidate State.

Contoh Operational Mode:

- `OPEN`
- `CLOSED`
- `RESTRICTED`
- `MAINTENANCE`
- `UNKNOWN_OPERATIONAL_MODE`

**Closed tidak sama dengan S4.**

## 10. Knowledge

Knowledge:

- tidak boleh menggantikan Evidence;
- tidak boleh menjadi vote;
- tidak boleh membuat Candidate-State support secara langsung;
- tidak boleh memenuhi Sufficiency sendirian;
- tidak boleh memaksa Estimate;
- harus **versioned**;
- harus memiliki **effective time**;
- harus memiliki **Learning atau governed import lineage**.

## 11. Human-in-the-Loop

- Human Task adalah **external workflow**.
- Human physical-condition response harus membuat Observation.
- Observation tersebut harus melalui Qualification.
- Officer title tidak otomatis berarti truth.
- Blindness dan exposure harus direkam.
- **Cannot Observe** dan **Decline Unsafe** harus didukung.

## 12. Model Integration

- Model training **bukan** AMEF Learning.
- Model Version **bukan** Knowledge.
- Model inference harus masuk kembali sebagai Observation.
- Model inference harus melalui Qualification.
- Model Confidence adalah Producer Confidence.
- Model tidak boleh menghasilkan official Estimate secara langsung.

## 13. Quarantine dan Reward

- Quarantine adalah **external workflow**.
- Quarantine tidak boleh mengubah historical Evidence atau Estimate.
- Reward adalah **external workflow**.
- Reward tidak boleh mengubah Contextual Reliability, Potential Influence, Effective Contribution, atau Estimate Confidence.
- **Tidak boleh ada reward-for-agreement.**

## 14. Configuration dan Historical Integrity

- Configuration harus **versioned**.
- Approved Configuration Version tidak boleh diedit.
- Reasoning Episode menggunakan satu **immutable Configuration Bundle**.
- Episode aktif tidak boleh mencampur Configuration lama dan baru.
- Historical records tidak boleh dihitung ulang diam-diam menggunakan Configuration terbaru.
- Semua outcome harus dapat ditelusuri ke Observation, Evidence, Evaluation, Reasoning, Configuration, Knowledge, method version, dan Release Baseline.
