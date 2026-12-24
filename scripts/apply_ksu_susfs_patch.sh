#!/bin/sh
# Ensure Linux 4.14 flex_array add_type() registers new types with SuSFS.
# Kept outside the upstream Baka-SU/BakaSU submodule so fresh clones and CI match local builds.
set -eu

TARGET="${1:-KernelSU/kernel/selinux/sepolicy.c}"

if [ ! -f "$TARGET" ]; then
    printf 'apply_ksu_susfs_patch: file not found: %s\n' "$TARGET" >&2
    exit 1
fi

python3 - "$TARGET" <<'PY'
import pathlib, sys

path = pathlib.Path(sys.argv[1])
text = path.read_text(encoding="utf-8")

unpatched = (
    "    flex_array_put_ptr(db->sym_val_to_name[SYM_TYPES], value - 1, key, GFP_KERNEL | __GFP_ZERO);\n"
    "\n"
    "    int i;\n"
    "    for (i = 0; i < db->p_roles.nprim; ++i) {\n"
    "        ebitmap_set_bit(&db->role_val_to_struct[i]->types, value - 1, 1);\n"
    "    }\n"
    "    return true;\n"
    "#endif\n"
)

patched = (
    "    flex_array_put_ptr(db->sym_val_to_name[SYM_TYPES], value - 1, key, GFP_KERNEL | __GFP_ZERO);\n"
    "\n"
    "    int i;\n"
    "    for (i = 0; i < db->p_roles.nprim; ++i) {\n"
    "        ebitmap_set_bit(&db->role_val_to_struct[i]->types, value - 1, 1);\n"
    "    }\n"
    "#ifdef CONFIG_KSU_SUSFS\n"
    "    susfs_add_sus_type(type_name, type->value);\n"
    "#endif // #ifdef CONFIG_KSU_SUSFS\n"
    "    return true;\n"
    "#endif\n"
)

if patched in text:
    print(f"apply_ksu_susfs_patch: already applied ({path})")
    sys.exit(0)

count = text.count(unpatched)
if count != 1:
    print(f"apply_ksu_susfs_patch: expected 1 flex_array add_type() anchor in {path}, found {count}", file=sys.stderr)
    sys.exit(1)

path.write_text(text.replace(unpatched, patched, 1), encoding="utf-8")
print(f"apply_ksu_susfs_patch: applied ({path})")
PY
