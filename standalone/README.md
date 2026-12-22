# Standalone build

For evaluation, [download the complete Docker kit](https://github.com/DZP-Intelligence/EmoLongBench/releases/download/v1.0.0/EmoLongBench-Standalone-v1.zip) and follow the [user guide](kit/README.md). The steps below are for maintainers rebuilding the image.

Use the signed-off Linux amd64 image archive with the launchers in kit/. The user guide in kit/README.md covers setup, provider privacy, costs and resumption. The image includes a CPU encoder, runtime templates and a per-profile AES-GCM package. The local image necessarily contains code and key material to read the data. This discourages casual copying rather than providing confidentiality against a host administrator. Do not publish data or the image without separate authorization. The source tree contains no official cards, sealed assets or build key.

## Maintainers

Use a trusted Linux amd64 host with GCC, matching Python development headers, cryptography, PyTorch, Transformers, ONNX, ONNX Runtime and NumPy. SENSE_ROOT points at the private directory containing the frozen role_card assets and demo_v2 runtime. The encoder is an offline snapshot of sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2 at revision e8f8c211226b894fcb81acc59f3b34ba3efd5f42. ENCODER_DIR points at the export directory.

    python standalone/export_encoder.py /path/to/snapshot "$ENCODER_DIR"
    PYTHON=python ./standalone/build.sh
    bash standalone/kit/run.sh --smoke
    docker save emolongbench-standalone:v1 | gzip -1 > dist/EmoLongBench-standalone-v1-linux-amd64.tar.gz

The staging directory is private and disposable. It includes selected engine modules and encrypted records only. Build from it via build.sh. Do not use the research tree as Docker build context. Each rebuild creates a new key. Ship the image archive beside the launcher files and .env.example, never a populated .env or a local outputs directory. Run live only with authorized providers. The hosted client and server remain separate deployment options.
