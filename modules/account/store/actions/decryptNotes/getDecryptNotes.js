export async function decryptNotes({ commit, dispatch }) {
  try {
    dispatch('loading/enable', { message: this.app.i18n.t('startDecryptingNotes') }, { root: true })

    const privateKey = await dispatch('getRecoveryKey', false)

    if (!privateKey) {
      return
    }

    const events = await dispatch('application/getEncryptedNotes', {}, { root: true })

    const { transactions, statistic, unSpent } = await dispatch('_encryptFormatTx', { events, privateKey })

    transactions.forEach((tx) => {
      commit('txHashKeeper/UPSERT_RESTORED_TX', tx, { root: true })
    })

    await dispatch('txHashKeeper/syncSpentStatus', {}, { root: true })

    dispatch('createMutation', { type: 'SET_STATISTIC', payload: { statistic } })

    return {
      unSpent,
      spent: transactions.length - unSpent,
      all: events.length ? events.length - 1 : 0
    }
  } catch (err) {
    dispatch('createMutation', {
      type: 'SET_DOMAIN_FAILED',
      payload: { key: 'decryptNotes', errorMessage: err.message }
    })
  } finally {
    dispatch('loading/disable', {}, { root: true })
  }
}
