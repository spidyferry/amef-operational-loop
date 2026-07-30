# Domain Glossary — ParkEase AMEF Reference Implementation

Glossary istilah domain ParkEase AMEF. Setiap istilah memiliki definisi yang harus dipatuhi secara konsisten di seluruh kode, dokumentasi, dan UI.

## Struktur Domain

### Facility

Entitas fisik atau administratif yang menyediakan kapasitas parkir. Satu Facility dapat memiliki satu atau lebih Parking Zone.

### Parking Zone

Unit terkecil yang diamati dan diestimasi ketersediaan parkirnya. Satu Parking Zone milik tepat satu Facility. Estimasi ketersediaan dilakukan pada level Zone.

### Zone Version

Versi dari Parking Zone yang merekam perubahan konfigurasi zone (misalnya perubahan kapasitas atau batas geografis). Zone Version bersifat versioned dan immutable setelah disetujui.

### Capacity

Jumlah total slot parkir yang tersedia di suatu Parking Zone pada Zone Version tertentu. Capacity adalah nilai integer non-negatif.

### Occupancy Ratio

Rasio jumlah kendaraan terisi terhadap Capacity. Nilai dapat lebih besar dari 1.00. Dihitung sebagai: `occupied / capacity`.

## Candidate State

### Candidate State

Klasifikasi diskrit dari Occupancy Ratio. Hanya ada empat: S1, S2, S3, S4. Tidak ada S5. Lihat AMEF_GUARDRAILS.md Section 7.

## Foundational AMEF Representations

### Observation

Klaim kondisi fisik yang masuk ke sistem. Bersifat immutable setelah dibentuk. Semua klaim kondisi fisik harus masuk melalui Observation. Correction membuat Observation baru; original tidak diubah.

### Observation Claim

Isi spesifik dari sebuah Observation — apa yang diklaim oleh pengamat tentang kondisi fisik pada waktu tertentu. Observation Claim adalah payload dari Observation.

### Qualification

Proses AMEF pertama. Memeriksa apakah sebuah Observation memenuhi syarat untuk menjadi Evidence. Hanya Qualification yang berhasil yang menghasilkan Evidence.

### Evidence

Representasi AMEF yang dihasilkan oleh Qualification yang berhasil. Evidence tidak memiliki permanent final weight. Evaluation tidak boleh memodifikasi Evidence. External client, model, dan human response tidak boleh membuat Evidence secara langsung.

### Evaluation Context

Konteks spesifik dimana Evidence dievaluasi. Evaluation bersifat context-specific — Evidence yang sama dapat dievaluasi berbeda pada konteks berbeda.

### Evaluation Result

Supporting record yang merekam hasil Evaluation untuk satu Evidence dalam satu Evaluation Context. Menghasilkan Contextual Reliability dan Potential Influence.

### Producer Confidence

Tingkat kepercayaan dari produsen Observation (pengamat, sensor, model). Berbeda dari Contextual Reliability. Untuk model, Producer Confidence adalah Model Confidence.

### Contextual Reliability

Reliabilitas Evidence dalam konteks evaluasi tertentu. Dihasilkan oleh Evaluation. Berbeda dari Producer Confidence. Tidak boleh diubah oleh Reward.

### Potential Influence

Seberapa besar pengaruh sebuah Evidence terhadap Reasoning dalam konteks tertentu. Dihasilkan oleh Evaluation. Tidak boleh diubah oleh Reward.

### Conflict

Kondisi dimana dua atau lebih Evidence memberikan informasi yang tidak konsisten. Conflict tidak otomatis berarti salah satu sumber berbohong. Conflict ditangani dalam Reasoning.

### Dependency

Hubungan antar Evidence dimana informasi dari satu tidak independen dari yang lain. Separate Evidence identity tidak otomatis berarti independent information. Dependency dianalisis dalam Reasoning.

### Current Evidence

Kumpulan Evidence yang relevan untuk satu Reasoning Episode tertentu. Bersifat episode-specific. Tidak semua Evidence di sistem adalah Current Evidence untuk episode tertentu.

### Reasoning Episode

Satu sesi Reasoning yang menggunakan frozen basis (Configuration Bundle dan Current Evidence yang dibekukan). Satu completed Reasoning Episode menghasilkan tepat satu: Estimate atau Safe Abstention. Technical failure menghasilkan keduanya.

### Effective Contribution

Kontribusi efektif dari sebuah Evidence terhadap hasil Reasoning. Hanya dihitung dalam Reasoning. Tidak boleh diubah oleh Reward.

### Sufficiency

Penilaian apakah Current Evidence cukup untuk menghasilkan Estimate. Hanya dinilai dalam Reasoning. Knowledge tidak boleh memenuhi Sufficiency sendirian.

### Estimate

Salah satu dari empat foundational AMEF representations. Hasil dari Reasoning Episode yang berhasil. Merekomendasikan Candidate State untuk suatu Parking Zone pada waktu tertentu. Estimate memiliki Estimate Confidence.

### Safe Abstention

Hasil dari Reasoning Episode dimana Sufficiency tidak terpenuhi. Bukan Candidate State. Bukan S5. Bukan Closed. Bukan zero occupancy. Bukan no record. Bukan technical failure. UI boleh menampilkan sebagai "Unavailable".

## Knowledge

### Knowledge Item

Satu unit Knowledge yang versioned. Tidak boleh menggantikan Evidence. Tidak boleh menjadi vote. Tidak boleh membuat Candidate-State support secara langsung. Tidak boleh memenuhi Sufficiency sendirian. Tidak boleh memaksa Estimate. Harus memiliki effective time.

### Knowledge Version

Versi spesifik dari Knowledge Item. Immutable setelah disetujui. Harus memiliki Learning atau governed import lineage.

### Learning Episode

Proses AMEF keempat. Menghasilkan atau memperbarui Knowledge. Model training bukan AMEF Learning.

## Human-in-the-Loop

### Human Task

External workflow record yang merekam tugas yang diberikan kepada manusia. Bukan proses AMEF. Human physical-condition response harus membuat Observation yang melalui Qualification.

### Human Response

Respon dari human task. Tidak boleh menjadi Evidence secara langsung. Jika berisi klaim kondisi fisik, harus menjadi Observation yang melalui Qualification.

### Validation Reference

External workflow record yang merekam referensi validasi. Bukan proses AMEF tambahan. Validation tidak boleh mengubah historical Evidence atau Estimate secara diam-diam.

## External Workflow Records

### Quarantine Case

External workflow record yang menandai sesuahu Evidence atau Estimate untuk karantina. Quarantine tidak boleh mengubah historical Evidence atau Estimate.

### Reward Record

External workflow record yang merekam reward. Reward tidak boleh mengubah Contextual Reliability, Potential Influence, Effective Contribution, atau Estimate Confidence. Tidak boleh ada reward-for-agreement.

## Snapshot dan Dataset

### Snapshot

Supporting record yang merekam state sistem pada waktu tertentu. Bersifat read-only setelah dibuat.

### Dataset Version

Supporting record yang merekam versi dataset untuk training atau analisis. Versioned dan immutable setelah dibuat.

### Model Version

Versi dari model yang digunakan untuk inference. Bukan Knowledge. Model inference harus masuk kembali sebagai Observation yang melalui Qualification.

## Configuration

### Configuration Version

Versi dari konfigurasi sistem. Immutable setelah disetujui. Episode aktif tidak boleh mencampur Configuration lama dan baru.

### Configuration Bundle

Kumpulan Configuration Version yang dibekukan untuk satu Reasoning Episode. Immutable. Satu Reasoning Episode menggunakan tepat satu Configuration Bundle.

## Audit dan Waktu

### Audit Event

Supporting record yang merekam aksi privileged atau perubahan state signifikan. Untuk traceability.

### Reference Time

Waktu referensi yang digunakan untuk menghitung Freshness dan effective time dalam Reasoning.

### Represented Time

Waktu kondisi fisik yang direpresentasikan oleh Observation. Ini adalah waktu yang digunakan untuk menghitung Freshness, bukan submission time.

### Submission Time

Waktu ketika Observation dikirim ke sistem. Bukan dasar perhitungan Freshness.

### Received Time

Waktu ketika Observation diterima oleh sistem. Bukan dasar perhitungan Freshness.
