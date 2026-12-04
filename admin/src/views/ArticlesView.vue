<template>
  <div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
      <h2 style="font-size:16px">المقالات ({{ articles.length }})</h2>
      <button class="btn btn-primary" @click="openForm(null)">+ إضافة مقال</button>
    </div>
    <div v-if="msg" :class="['alert', msg.type==='ok'?'alert-success':'alert-error']">{{ msg.text }}</div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th></th><th>العنوان</th><th>الحالة</th><th>التاريخ</th><th></th></tr></thead>
          <tbody>
            <tr v-for="a in articles" :key="a.id">
              <td style="width:72px"><img v-if="a.cover_url" :src="a.cover_url" alt="" style="width:64px;height:44px;object-fit:cover;border-radius:6px" /></td>
              <td><strong>{{ a.title_ar }}</strong><br><small style="opacity:.55">{{ a.title_en }}</small></td>
              <td><span :class="['badge', a.is_published ? 'badge-green' : 'badge-gray']">{{ a.is_published ? 'منشور' : 'مسودة' }}</span></td>
              <td style="font-size:12px;white-space:nowrap">{{ new Date(a.published_at || a.created_at).toLocaleDateString('ar-EG') }}</td>
              <td style="display:flex;gap:6px">
                <button class="btn btn-primary btn-sm" @click="openForm(a)">تعديل</button>
                <button class="btn btn-danger btn-sm" @click="del(a)">حذف</button>
              </td>
            </tr>
            <tr v-if="!articles.length"><td colspan="5" style="text-align:center;opacity:.5;padding:40px">لا توجد مقالات بعد. اضغط «إضافة مقال» لكتابة أول مقال.</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="form" class="modal-backdrop" @click.self="form=null">
      <div class="modal-box">
        <h3>{{ form.id ? 'تعديل مقال' : 'مقال جديد' }}</h3>
        <div v-if="formErr" class="alert alert-error">{{ formErr }}</div>
        <div class="lang-tabs">
          <div :class="['lang-tab',tab==='ar'?'active':'']" @click="tab='ar'">العربية</div>
          <div :class="['lang-tab',tab==='en'?'active':'']" @click="tab='en'">English</div>
        </div>
        <template v-if="tab==='ar'">
          <div class="form-group"><label class="form-label">عنوان المقال *</label><input v-model="form.title_ar" class="form-control" /></div>
          <div class="form-group"><label class="form-label">ملخص قصير (يظهر في قائمة المقالات)</label><textarea v-model="form.excerpt_ar" class="form-control" rows="2" /></div>
          <div class="form-group">
            <label class="form-label">نص المقال *</label>
            <textarea v-model="form.body_ar" class="form-control" rows="12" />
            <small style="opacity:.6">افصل بين الفقرات بسطر فارغ. لعنوان فرعي اكتب ## في أول السطر.</small>
          </div>
        </template>
        <template v-else>
          <div class="form-group"><label class="form-label">Title (optional)</label><input v-model="form.title_en" class="form-control" style="direction:ltr" /></div>
          <div class="form-group"><label class="form-label">Short summary</label><textarea v-model="form.excerpt_en" class="form-control" rows="2" style="direction:ltr" /></div>
          <div class="form-group">
            <label class="form-label">Article text</label>
            <textarea v-model="form.body_en" class="form-control" rows="12" style="direction:ltr" />
            <small style="opacity:.6">إذا تركت الإنجليزية فارغة تظهر النسخة العربية في الموقع الإنجليزي.</small>
          </div>
        </template>

        <div class="form-group">
          <label class="form-label">صورة المقال</label>
          <div v-if="form.cover_url && !removeCover" style="margin-bottom:8px">
            <img :src="form.cover_url" alt="" style="width:160px;height:100px;object-fit:cover;border-radius:8px" />
            <label style="display:flex;gap:6px;align-items:center;margin-top:6px;cursor:pointer"><input type="checkbox" v-model="removeCover" /> حذف الصورة الحالية</label>
          </div>
          <input type="file" accept="image/jpeg,image/png,image/webp" class="form-control" @change="e => cover = e.target.files[0]" />
        </div>
        <div class="form-group"><label style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" v-model="form.is_published" /> نشر المقال على الموقع</label></div>

        <div style="display:flex;gap:10px;margin-top:4px">
          <button class="btn btn-primary" :disabled="saving" @click="save">{{ saving ? '...' : 'حفظ' }}</button>
          <button class="btn btn-ghost" @click="form=null">إلغاء</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'

const articles = ref([]), form = ref(null), tab = ref('ar'), saving = ref(false), msg = ref(null), formErr = ref('')
const cover = ref(null), removeCover = ref(false)

onMounted(load)
async function load() { articles.value = (await api.getArticles()).data }

async function openForm(a) {
  formErr.value = ''; cover.value = null; removeCover.value = false; tab.value = 'ar'
  form.value = a
    ? (await api.getArticle(a.id)).data
    : { title_ar: '', title_en: '', excerpt_ar: '', excerpt_en: '', body_ar: '', body_en: '', is_published: true }
}

async function save() {
  formErr.value = ''
  if (!form.value.title_ar?.trim() || !form.value.body_ar?.trim()) { formErr.value = 'اكتب عنوان المقال ونصه بالعربية'; tab.value = 'ar'; return }
  saving.value = true
  const fd = new FormData()
  for (const k of ['title_ar', 'title_en', 'excerpt_ar', 'excerpt_en', 'body_ar', 'body_en']) fd.append(k, form.value[k] ?? '')
  fd.append('is_published', form.value.is_published ? 1 : 0)
  if (cover.value) fd.append('cover', cover.value)
  if (removeCover.value) fd.append('remove_cover', 1)
  try {
    if (form.value.id) await api.updateArticle(form.value.id, fd)
    else await api.createArticle(fd)
    form.value = null; await load()
    msg.value = { type: 'ok', text: 'تم الحفظ' }; setTimeout(() => msg.value = null, 3000)
  } catch (e) {
    formErr.value = Object.values(e.response?.data?.errors || {}).flat()[0] || e.response?.data?.message || 'حدث خطأ'
  } finally { saving.value = false }
}

async function del(a) {
  if (!confirm(`حذف المقال "${a.title_ar}"؟`)) return
  await api.deleteArticle(a.id); await load()
}
</script>

<style scoped>
.modal-backdrop { position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;z-index:100 }
.modal-box { background:#fff;border-radius:16px;padding:32px;width:640px;max-width:95vw;max-height:90vh;overflow-y:auto }
.modal-box h3 { font-size:18px;margin-bottom:20px }
</style>
