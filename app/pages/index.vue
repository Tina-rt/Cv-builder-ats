<script setup lang="ts">
import { onMounted } from 'vue'
import { useResume } from '~/composables/useResume'

const { init, loadSample, clearAll } = useResume()

// Initialize state on mount (loads local storage or default sample data)
onMounted(() => {
  init()
})
</script>

<template>
  <div class="app-container">
    <!-- Header -->
    <header class="header">
      <div class="logo-container">
        <div class="logo-icon">📄</div>
        <div class="logo-text">Générateur de CV ATS</div>
        <div class="logo-badge">Optimisé ATS</div>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="loadSample">
          🔄 Charger l'exemple
        </button>
        <button class="btn btn-danger" @click="clearAll">
          🗑️ Vider le formulaire
        </button>
      </div>
    </header>

    <!-- Main Grid Workspace -->
    <main class="main-workspace">
      <!-- Editor Form (Left side) -->
      <section class="editor-panel">
        <ResumeForm />
      </section>

      <!-- Preview Paper (Right side) -->
      <section class="preview-panel">
        <ResumePreview />
      </section>
    </main>
  </div>
</template>
