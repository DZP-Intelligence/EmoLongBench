// Distribution deterrent only. Local administrators control the process.
// No cleartext key file is copied into any Docker layer.
#define Py_LIMITED_API 0x030a0000
#define PY_SSIZE_T_CLEAN
#include <Python.h>
#ifndef BUNDLE_KEY
#error Build with pack.py
#endif
static const unsigned char key[32] = { BUNDLE_KEY };

static PyObject *unseal(PyObject *self, PyObject *args) {
    PyObject *nonce, *blob, *label;
    if (!PyArg_ParseTuple(args, "SSS", &nonce, &blob, &label)) return NULL;
    PyObject *module = PyImport_ImportModule("cryptography.hazmat.primitives.ciphers.aead");
    if (!module) return NULL;
    PyObject *cipher = PyObject_CallMethod(module, "AESGCM", "y#", key, (Py_ssize_t)sizeof key);
    Py_DECREF(module);
    if (!cipher) return NULL;
    PyObject *result = PyObject_CallMethod(cipher, "decrypt", "OOO", nonce, blob, label);
    Py_DECREF(cipher);
    return result;
}
static PyMethodDef methods[] = {
    {"unseal", unseal, METH_VARARGS, NULL},
    {NULL,NULL,0,NULL}
};
static struct PyModuleDef mod = {PyModuleDef_HEAD_INIT, "_vault", NULL, -1, methods};
PyMODINIT_FUNC PyInit__vault(void) { return PyModule_Create(&mod); }
