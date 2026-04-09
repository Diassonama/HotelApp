// Hotel.Domain/Entities/BaseEntity.cs
using System;

namespace Hotel.Domain.Entities
{
    public abstract class BaseEntity
    {
        public int Id { get; protected set; }
        public DateTime CreatedAt { get; protected set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; protected set; }
        public bool IsDeleted { get; protected set; } = false;

        protected void SetUpdatedAt()
        {
            UpdatedAt = DateTime.UtcNow;
        }

        protected void MarkAsDeleted()
        {
            IsDeleted = true;
            SetUpdatedAt();
        }
    }
}
