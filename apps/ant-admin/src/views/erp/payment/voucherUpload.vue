<script lang="ts" setup>
import type { UploadProps } from 'ant-design-vue';

import type { AttachmentItem } from './api';

import { computed, ref } from 'vue';

import { Eye, LoaderCircle, PlusOutlined, X } from '@vben/icons';

import { Image, message, Upload } from 'ant-design-vue';

import { Resource } from '#/api/core/upload';

import {
  attachmentExt,
  attachmentUrl,
  isImageAttachment,
  parseAttachments,
} from './api';

defineOptions({ name: 'VoucherUpload' });

const props = withDefaults(defineProps<{ max?: number }>(), { max: 9 });

const model = defineModel<AttachmentItem[]>({ default: () => [] });

const list = computed<AttachmentItem[]>(() => parseAttachments(model.value));
const pending = ref(0);
const uploading = computed(() => pending.value > 0);

const previewVisible = ref(false);
const previewUrl = ref('');

const handleVisibleChange = (visible: boolean) => {
  previewVisible.value = visible;
  if (!visible) {
    previewUrl.value = '';
  }
};

const preview = (item: AttachmentItem) => {
  const url = attachmentUrl(item);
  if (!url) {
    message.warning('凭证地址无效，无法预览');
    return;
  }
  if (isImageAttachment(item)) {
    previewUrl.value = url;
    previewVisible.value = true;
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
};

const remove = (index: number) => {
  const next = [...list.value];
  next.splice(index, 1);
  model.value = next;
};

const beforeUpload: UploadProps['beforeUpload'] = (file) => {
  const isImage = !!file.type?.startsWith('image/');
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  if (!isImage && !isPdf) {
    message.warning('仅支持上传图片或 PDF 格式的凭证');
    return false;
  }
  if (file.size > 20 * 1024 * 1024) {
    message.warning('单个凭证文件不能超过 20MB');
    return false;
  }
  if (list.value.length + pending.value >= props.max) {
    message.warning(`最多上传 ${props.max} 个凭证`);
    return false;
  }
  return true;
};

const customRequest: UploadProps['customRequest'] = async (options) => {
  const { file, onError, onProgress, onSuccess } = options;
  const rawFile = file as File;
  if (list.value.length + pending.value >= props.max) {
    message.warning(`最多上传 ${props.max} 个凭证`);
    onError?.(new Error('超出数量限制'));
    return;
  }
  pending.value++;
  try {
    const response: any = await Resource.uploadApi(
      { file: rawFile },
      {
        onUploadProgress: (ev: any) => {
          if (ev.total) {
            onProgress?.({
              percent: Math.round((ev.loaded / ev.total) * 100),
            });
          }
        },
      },
    );
    if (!response?.url && !response?.path) {
      throw new Error('上传结果无效');
    }
    const item: AttachmentItem = {
      id: response.id,
      name: rawFile.name,
      path: response.path || '',
      type: rawFile.type || '',
      url: response.url || response.path || '',
    };
    model.value = [...list.value, item];
    onSuccess?.(response);
    message.success('凭证上传成功');
  } catch {
    onError?.(new Error('凭证上传失败'));
  } finally {
    pending.value--;
  }
};
</script>

<template>
  <div>
    <div class="flex flex-wrap gap-[10px]">
      <div
        v-for="(item, index) in list"
        :key="`${item.id || index}-${item.url}`"
        class="w-[92px]"
      >
        <div
          class="group relative h-[92px] w-[92px] cursor-pointer overflow-hidden rounded-[6px] border border-solid border-[#d9d9d9] bg-[#fafafa]"
          @click="preview(item)"
        >
          <img
            v-if="isImageAttachment(item)"
            :src="attachmentUrl(item)"
            :alt="item.name || '回款凭证'"
            class="h-full w-full object-cover"
          />
          <div
            v-else
            class="flex h-full w-full flex-col items-center justify-center px-[6px]"
          >
            <span
              class="rounded-[3px] px-[6px] py-[2px] text-[10px] font-semibold uppercase text-white"
              :class="
                attachmentExt(item) === 'PDF' ? 'bg-[#ff4d4f]' : 'bg-[#1677ff]'
              "
            >
              {{ attachmentExt(item) }}
            </span>
            <span
              class="mt-[6px] line-clamp-2 break-all text-center text-[11px] leading-[14px] text-[#8c8c8c]"
            >
              {{ item.name || '凭证文件' }}
            </span>
          </div>
          <div
            class="absolute inset-0 hidden items-center justify-center bg-black/45 text-white group-hover:flex"
          >
            <Eye class="h-[18px] w-[18px]" />
          </div>
          <button
            type="button"
            class="absolute right-[2px] top-[2px] hidden h-[18px] w-[18px] cursor-pointer items-center justify-center rounded-full border-0 bg-black/55 text-white hover:bg-black/80 group-hover:flex"
            title="移除"
            @click.stop="remove(index)"
          >
            <X class="h-[12px] w-[12px]" />
          </button>
        </div>
        <div
          class="mt-[4px] w-[92px] truncate text-center text-[11px] text-[#8c8c8c]"
          :title="item.name"
        >
          {{ item.name || attachmentExt(item) }}
        </div>
      </div>

      <Upload
        v-if="list.length < max"
        accept="image/*,.pdf,application/pdf"
        :before-upload="beforeUpload"
        :custom-request="customRequest"
        :multiple="true"
        :show-upload-list="false"
      >
        <div
          class="flex h-[92px] w-[92px] cursor-pointer flex-col items-center justify-center rounded-[6px] border border-dashed border-[#d9d9d9] bg-[#fafafa] text-[#8c8c8c] transition-colors hover:border-[#1677ff] hover:text-[#1677ff]"
        >
          <LoaderCircle
            v-if="uploading"
            class="h-[18px] w-[18px] animate-spin"
          />
          <PlusOutlined v-else />
          <div class="mt-[6px] text-[12px]">
            {{ uploading ? '上传中...' : '上传凭证' }}
          </div>
        </div>
      </Upload>
    </div>

    <div class="mt-[6px] text-[12px] leading-[18px] text-[#8c8c8c]">
      支持 JPG / PNG / PDF 等格式，单个文件不超过 20MB，最多
      {{ max }} 个；点击缩略图可预览
    </div>

    <Image
      :width="200"
      :style="{ display: 'none' }"
      :src="previewUrl"
      :preview="{
        visible: previewVisible,
        onVisibleChange: handleVisibleChange,
      }"
    />
  </div>
</template>
