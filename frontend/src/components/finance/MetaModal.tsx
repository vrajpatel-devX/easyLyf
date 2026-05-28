import React from "react";

interface MetaModalProps {
  type: "category" | "payment_method" | null;
  onClose: () => void;
  newMetaName: string;
  setNewMetaName: (name: string) => void;
  onAdd: () => void;
  items: any[];
  onDelete: (id: number) => void;
}

export const MetaModal: React.FC<MetaModalProps> = ({
  type,
  onClose,
  newMetaName,
  setNewMetaName,
  onAdd,
  items,
  onDelete
}) => {
  if (!type) return null;

  return (
    <div className="finance-modal-overlay" onClick={onClose}>
      <div className="finance-modal finance-meta-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Manage {type === "category" ? "Categories" : "Payment Methods"}</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="meta-add-form">
            <input 
              type="text" 
              placeholder={`New ${type === "category" ? "category" : "payment method"} name...`}
              value={newMetaName}
              onChange={e => setNewMetaName(e.target.value)}
            />
            <button className="add-btn" onClick={onAdd}>Add</button>
          </div>
          
          <div className="meta-list custom-scrollbar">
            {items.map(item => (
              <div key={item.id} className="meta-item">
                <span>{item.name}</span>
                <button className="delete-btn" onClick={() => onDelete(item.id)}>🗑️</button>
              </div>
            ))}
          </div>
          
          <p className="meta-hint">Note: Items used in transactions cannot be deleted.</p>
        </div>
      </div>
    </div>
  );
};
