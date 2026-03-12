<template>
  <div style="height: 100%; padding: 5px; overflow: hidden">
    <router-view :key="$route.fullPath" />
  </div>
</template>
