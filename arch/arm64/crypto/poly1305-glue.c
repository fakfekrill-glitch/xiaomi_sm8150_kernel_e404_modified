// SPDX-License-Identifier: GPL-2.0
/*
 * OpenSSL/Cryptogams accelerated Poly1305 transform for arm64
 *
 * Copyright (C) 2019 Linaro Ltd. <ard.biesheuvel@linaro.org>
 */

#include <asm/hwcap.h>
#include <asm/neon.h>
#include <asm/simd.h>
#include <asm/unaligned.h>
#include <crypto/algapi.h>
#include <crypto/internal/hash.h>
#include <crypto/poly1305.h>
#include <linux/crypto.h>
#include <linux/jump_label.h>
#include <linux/kernel.h>
#include <linux/module.h>

asmlinkage void poly1305_init_arm64(void *state, const u8 *key);
asmlinkage void poly1305_blocks_arm64(void *state, const u8 *src, u32 len,
				      u32 hibit);
asmlinkage void poly1305_blocks_neon_arm64(void *state, const u8 *src, u32 len,
					  u32 hibit);
asmlinkage void poly1305_emit_arm64(void *state, u8 *digest, const u32 *nonce);

/*
 * poly1305-core.S expects 192 bytes of zero-initialized key/state storage:
 * h[3] (24B) + is_base2_26 (8B) + r[2] (16B) + NEON power table (144B).
 */
struct poly1305_arm64_state {
	u64 raw[24];
};

struct poly1305_arm64_desc_ctx {
	struct poly1305_arm64_state state;
	u32 s[4];
	u8 buf[POLY1305_BLOCK_SIZE];
	unsigned int buflen;
	bool rset;
	bool sset;
};

static DEFINE_STATIC_KEY_FALSE(have_neon);

static int neon_poly1305_init(struct shash_desc *desc)
{
	struct poly1305_arm64_desc_ctx *dctx = shash_desc_ctx(desc);

	dctx->buflen = 0;
	dctx->rset = false;
	dctx->sset = false;

	return 0;
}

static void neon_poly1305_blocks(struct poly1305_arm64_desc_ctx *dctx,
				 const u8 *src, u32 len, u32 hibit,
				 bool do_neon)
{
	if (unlikely(!dctx->sset)) {
		if (!dctx->rset && len >= POLY1305_BLOCK_SIZE) {
			poly1305_init_arm64(&dctx->state, src);
			src += POLY1305_BLOCK_SIZE;
			len -= POLY1305_BLOCK_SIZE;
			dctx->rset = true;
		}
		if (len >= POLY1305_BLOCK_SIZE) {
			dctx->s[0] = get_unaligned_le32(src +  0);
			dctx->s[1] = get_unaligned_le32(src +  4);
			dctx->s[2] = get_unaligned_le32(src +  8);
			dctx->s[3] = get_unaligned_le32(src + 12);
			src += POLY1305_BLOCK_SIZE;
			len -= POLY1305_BLOCK_SIZE;
			dctx->sset = true;
		}
		if (len < POLY1305_BLOCK_SIZE)
			return;
	}

	len &= ~(POLY1305_BLOCK_SIZE - 1);

	if (static_branch_likely(&have_neon) && likely(do_neon))
		poly1305_blocks_neon_arm64(&dctx->state, src, len, hibit);
	else
		poly1305_blocks_arm64(&dctx->state, src, len, hibit);
}

static void neon_poly1305_do_update(struct poly1305_arm64_desc_ctx *dctx,
				    const u8 *src, u32 len, bool do_neon)
{
	if (unlikely(dctx->buflen)) {
		u32 bytes = min(len, POLY1305_BLOCK_SIZE - dctx->buflen);

		memcpy(dctx->buf + dctx->buflen, src, bytes);
		src += bytes;
		len -= bytes;
		dctx->buflen += bytes;

		if (dctx->buflen == POLY1305_BLOCK_SIZE) {
			neon_poly1305_blocks(dctx, dctx->buf,
					     POLY1305_BLOCK_SIZE, 1, false);
			dctx->buflen = 0;
		}
	}

	if (likely(len >= POLY1305_BLOCK_SIZE)) {
		neon_poly1305_blocks(dctx, src, len, 1, do_neon);
		src += round_down(len, POLY1305_BLOCK_SIZE);
		len %= POLY1305_BLOCK_SIZE;
	}

	if (unlikely(len)) {
		dctx->buflen = len;
		memcpy(dctx->buf, src, len);
	}
}

static int neon_poly1305_update(struct shash_desc *desc,
				const u8 *src, unsigned int srclen)
{
	struct poly1305_arm64_desc_ctx *dctx = shash_desc_ctx(desc);
	bool do_neon = may_use_simd() && srclen > 128;

	if (static_branch_likely(&have_neon) && do_neon)
		kernel_neon_begin();
	neon_poly1305_do_update(dctx, src, srclen, do_neon);
	if (static_branch_likely(&have_neon) && do_neon)
		kernel_neon_end();

	return 0;
}

static int neon_poly1305_final(struct shash_desc *desc, u8 *dst)
{
	struct poly1305_arm64_desc_ctx *dctx = shash_desc_ctx(desc);

	if (unlikely(!dctx->sset))
		return -ENOKEY;

	if (unlikely(dctx->buflen)) {
		dctx->buf[dctx->buflen++] = 1;
		memset(dctx->buf + dctx->buflen, 0,
		       POLY1305_BLOCK_SIZE - dctx->buflen);
		poly1305_blocks_arm64(&dctx->state, dctx->buf,
				      POLY1305_BLOCK_SIZE, 0);
	}

	poly1305_emit_arm64(&dctx->state, dst, dctx->s);
	memzero_explicit(dctx, sizeof(*dctx));
	return 0;
}

static struct shash_alg neon_poly1305_alg = {
	.init			= neon_poly1305_init,
	.update			= neon_poly1305_update,
	.final			= neon_poly1305_final,
	.digestsize		= POLY1305_DIGEST_SIZE,
	.descsize		= sizeof(struct poly1305_arm64_desc_ctx),

	.base.cra_name		= "poly1305",
	.base.cra_driver_name	= "poly1305-neon",
	.base.cra_priority	= 200,
	.base.cra_flags		= CRYPTO_ALG_TYPE_SHASH,
	.base.cra_blocksize	= POLY1305_BLOCK_SIZE,
	.base.cra_module	= THIS_MODULE,
};

static int __init neon_poly1305_mod_init(void)
{
	if (!(elf_hwcap & HWCAP_ASIMD))
		return 0;

	static_branch_enable(&have_neon);

	return crypto_register_shash(&neon_poly1305_alg);
}

static void __exit neon_poly1305_mod_exit(void)
{
	if (elf_hwcap & HWCAP_ASIMD)
		crypto_unregister_shash(&neon_poly1305_alg);
}

module_init(neon_poly1305_mod_init);
module_exit(neon_poly1305_mod_exit);

MODULE_DESCRIPTION("Poly1305 authenticator algorithm (ARM64 scalar and NEON)");
MODULE_AUTHOR("Ard Biesheuvel <ard.biesheuvel@linaro.org>");
MODULE_LICENSE("GPL v2");
MODULE_ALIAS_CRYPTO("poly1305");
MODULE_ALIAS_CRYPTO("poly1305-neon");
