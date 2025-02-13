<template>
  <div class="project-management">
    <div class="header">
      <h1>项目管理</h1>
      <div class="button-group">
        <button class="add-button" @click="addSupplier">新增项目</button>
        <button class="delete-button" @click="deleteSuppliers">批量删除</button>
      </div>
    </div>

    <table class="supplier-table">
      <thead>
        <tr>
          <th><input type="checkbox" v-model="selectAll" @change="toggleSelectAll" /></th>
          <th>项目ID</th>
          <th>项目名称</th>
          <th>联系人姓名</th>
          <th>联系人邮箱</th>
          <th>创建时间</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="supplier in suppliers" :key="supplier.id">
          <td><input type="checkbox" v-model="selectedSuppliers" :value="supplier.id" /></td>
          <td>{{ supplier.licenseNumber }}</td>
          <td>{{ supplier.name }}</td>
          <td>{{ supplier.contactName }}</td>
          <td>{{ supplier.contactEmail }}</td>
          <td>{{ supplier.createdAt }}</td>
          <td>
            <button class="view-button" @click="viewSupplier(supplier)">查看</button>
            <button class="edit-button" @click="editSupplier(supplier)">编辑</button>
            <button class="delete-button" @click="deleteSupplier(supplier.id)">删除</button>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Modal Window -->
    <div v-if="showModal" class="modal">
      <div class="modal-content">
        <h2>{{ isEditing ? "编辑项目" : "查看项目" }}</h2>
        <label>项目ID:</label>
        <input type="text" v-model="currentSupplier.licenseNumber" disabled />

        <label>项目名称:</label>
        <input type="text" v-model="currentSupplier.name" :disabled="!isEditing" />

        <label>联系人姓名:</label>
        <input type="text" v-model="currentSupplier.contactName" :disabled="!isEditing" />

        <label>联系人邮箱:</label>
        <input type="email" v-model="currentSupplier.contactEmail" :disabled="!isEditing" />

        <label>创建时间:</label>
        <input type="text" v-model="currentSupplier.createdAt" disabled />

        <div class="modal-buttons">
          <button v-if="isEditing" class="save-button" @click="saveChanges">保存</button>
          <button class="close-button" @click="closeModal">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import "./index.scss";
export default {
  data() {
    return {
      suppliers: [
        {
          id: 1,
          licenseNumber: "AH123456",
          name: "安徽铁工厂",
          contactName: "张三",
          contactEmail: "thatcompany.com.",
          contactPhone: "16575424562",
          createdAt: "2024-12-01 14:00:00"
        }
      ],
      selectedSuppliers: [],
      selectAll: false,
      showModal: false,
      isEditing: false,
      currentSupplier: {}
    };
  },
  methods: {
    addSupplier() {
      const newSupplier = {
        id: this.suppliers.length + 1,
        licenseNumber: "NewID" + (this.suppliers.length + 1),
        name: "新项目",
        contactName: "李四",
        contactEmail: "new@example.com",
        contactPhone: "1234567890",
        createdAt: new Date().toISOString().slice(0, 19).replace("T", " ")
      };
      this.suppliers.push(newSupplier);
      alert("新增项目成功!");
    },
    deleteSuppliers() {
      if (this.selectedSuppliers.length === 0) {
        alert("请选择要删除的项目!");
        return;
      }
      this.suppliers = this.suppliers.filter(supplier => !this.selectedSuppliers.includes(supplier.id));
      this.selectedSuppliers = [];
      this.selectAll = false;
      alert("批量删除成功!");
    },
    viewSupplier(supplier) {
      this.currentSupplier = { ...supplier };
      this.isEditing = false;
      this.showModal = true;
    },
    editSupplier(supplier) {
      this.currentSupplier = { ...supplier };
      this.isEditing = true;
      this.showModal = true;
    },
    saveChanges() {
      const index = this.suppliers.findIndex(s => s.id === this.currentSupplier.id);
      if (index !== -1) {
        this.suppliers[index] = { ...this.currentSupplier };
        alert("修改成功!");
      }
      this.showModal = false;
    },
    deleteSupplier(id) {
      this.suppliers = this.suppliers.filter(supplier => supplier.id !== id);
      alert("项目删除成功!");
    },
    toggleSelectAll() {
      if (this.selectAll) {
        this.selectedSuppliers = this.suppliers.map(s => s.id);
      } else {
        this.selectedSuppliers = [];
      }
    },
    closeModal() {
      this.showModal = false;
    }
  }
};
</script>
