<template>
  <div>
    <p style="margin-bottom:16px;opacity:.7">صور JPG أو PNG أو WebP بحد أقصى 4 ميجابايت. الأفضل صور أفقية.</p>
    <div v-if="msg" :class="['alert', msg.type==='ok'?'alert-success':'alert-error']">{{ msg.text }}</div>

    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:20px">
      <div v-for="slot in slots" :key="slot.key" class="card" style="margin:0">
        <strong>{{ slot.label }}</strong><br>
        <small style="opacity:.55">صفحة {{ slot.page }}</small>
        <div style="aspect-ratio:4/3;margin:12px 0;border-radius:10px;overflow:hidden;background:#eef0f4;display:flex;align-items:center;justify-content:center">
          <img :src="images[slot.key] || `${siteUrl}/assets/photos/${slot.key}.jpg`" :alt="slot.label" style="width:100%;height:100%;object-fit:cover" />
        </div>
        <small style="opacity:.6;display:block;margin-bottom:8px">{{ images[slot.key] ? 'صورة مرفوعة من لوحة التحكم' : 'الصورة الافتراضية للموقع' }}</small>
        <div style="display:flex;gap:8px;align-items:center">
          <label class="btn btn-primary btn-sm" style="cursor:pointer">
            {{ busy === slot.key ? 'جارٍ الرفع...' : images[slot.key] ? 'تغيير الصورة' : 'رفع صورة' }}
            <input type="file" accept="image/jpeg,image/png,image/webp" hidden :disabled="!!busy" @change="upload(slot.key, $event)" />
          </label>
          <button v-if="images[slot.key]" class="btn btn-danger btn-sm" :disabled="!!busy" @click="remove(slot)">استعادة الافتراضية</button>
        </div>
      </div>
    </div>

    <h2 style="font-size:18px;margin:40px 0 6px">معارض الصور</h2>
    <p style="margin-bottom:16px;opacity:.7">كل صفحة يمكن أن تعرض عدة صور. ارفع أكثر من صورة مرة واحدة. عند رفع أول صورة تحل صورك محل الصور الافتراضية.</p>
    <div class="lang-tabs" style="margin-bottom:16px">
      <div v-for="g in galleryPages" :key="g.key" :class="['lang-tab', galleryTab===g.key?'active':'']" @click="galleryTab=g.key">{{ g.label }}</div>
    </div>
    <div class="card" style="margin:0">
      <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:16px">
        <label class="btn btn-primary" style="cursor:pointer">
          {{ busy === 'gallery' ? 'جارٍ الرفع...' : '+ رفع صور' }}
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden :disabled="!!busy" @change="uploadGallery" />
        </label>
        <small style="opacity:.6">حتى 10 صور في المرة، كل صورة حتى 4 ميجابايت.</small>
      </div>
      <small v-if="!uploaded.length" style="display:block;margin-bottom:12px;opacity:.7">هذه هي الصور الافتراضية للصفحة. ارفع صورك لتحل محلها.</small>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px">
        <div v-for="(p, i) in shown" :key="p.id ?? p.url" style="border:1px solid #e6e8ee;border-radius:10px;overflow:hidden">
          <img :src="p.url" alt="" style="display:block;width:100%;aspect-ratio:4/3;object-fit:cover" />
          <div v-if="p.id" style="display:flex;gap:6px;padding:8px">
            <button class="btn btn-ghost btn-sm" :disabled="!!busy || i === 0" @click="move(i, -1)">تقديم</button>
            <button class="btn btn-ghost btn-sm" :disabled="!!busy || i === shown.length - 1" @click="move(i, 1)">تأخير</button>
            <button class="btn btn-danger btn-sm" :disabled="!!busy" @click="removeGallery(p)">حذف</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../services/api'
import galleryDefaults from '../galleryDefaults.json'

const slots = [
  { key: 'home_facade', page: 'الرئيسية', label: 'الحديقة أو الواجهة' },
  { key: 'home_rooms', page: 'الرئيسية', label: 'الغرف أو المساحات الداخلية' },
  { key: 'about_facade', page: 'من نحن', label: 'واجهة المركز' },
  { key: 'about_rooms', page: 'من نحن', label: 'غرف الإقامة' },
  { key: 'about_sessions', page: 'من نحن', label: 'غرفة الجلسات' },
  { key: 'about_common', page: 'من نحن', label: 'المساحات المشتركة' },
  { key: 'detox_center', page: 'سحب السموم', label: 'مركز سحب السموم' },
  { key: 'family_session', page: 'للعائلة', label: 'جلسات الأسرة' },
]
const siteUrl = import.meta.env.VITE_SITE_URL || 'http://localhost:4200'
const images = ref({}), busy = ref(''), msg = ref(null)

const galleryPages = [
  { key: 'home', label: 'الرئيسية' },
  { key: 'about', label: 'من نحن' },
  { key: 'detox', label: 'سحب السموم' },
  { key: 'team', label: 'فريق العمل' },
  { key: 'services', label: 'خدماتنا' },
]
const galleryTab = ref('home'), galleries = ref({})
const uploaded = computed(() => galleries.value[galleryTab.value] || [])
const shown = computed(() => uploaded.value.length
  ? uploaded.value
  : (galleryDefaults[galleryTab.value] || []).map(p => ({ id: null, url: siteUrl + p })))

onMounted(async () => {
  run('load', () => api.getImages())
  galleries.value = (await api.getGalleries()).data
})

async function galleryRun(request, success) {
  busy.value = 'gallery'; msg.value = null
  try {
    galleries.value = (await request()).data
    if (success) msg.value = { type: 'ok', text: success }
  } catch (e) {
    msg.value = { type: 'err', text: Object.values(e.response?.data?.errors || {}).flat()[0] || e.response?.data?.message || 'حدث خطأ' }
  } finally { busy.value = '' }
}

function uploadGallery(event) {
  const files = [...event.target.files]
  event.target.value = ''
  if (!files.length) return
  const fd = new FormData()
  files.forEach(f => fd.append('images[]', f))
  galleryRun(() => api.uploadGallery(galleryTab.value, fd), 'تم رفع الصور')
}

function move(i, d) {
  const ids = uploaded.value.map(p => p.id)
  ;[ids[i], ids[i + d]] = [ids[i + d], ids[i]]
  galleryRun(() => api.reorderGallery(galleryTab.value, ids))
}

function removeGallery(p) {
  if (confirm('حذف هذه الصورة؟')) galleryRun(() => api.deleteGalleryImage(p.id), 'تم حذف الصورة')
}

async function run(key, request, success) {
  busy.value = key; msg.value = null
  try {
    images.value = (await request()).data
    if (success) msg.value = { type: 'ok', text: success }
  } catch (e) {
    msg.value = { type: 'err', text: e.response?.data?.message || 'حدث خطأ' }
  } finally { busy.value = '' }
}

function upload(key, event) {
  const file = event.target.files[0]
  event.target.value = ''
  if (!file) return
  const fd = new FormData()
  fd.append('image', file)
  run(key, () => api.uploadImage(key, fd), 'تم رفع الصورة')
}

function remove(slot) {
  if (confirm(`حذف الصورة المرفوعة لـ "${slot.label}" والرجوع للصورة الافتراضية؟`)) run(slot.key, () => api.deleteImage(slot.key), 'تم حذف الصورة')
}
</script>
