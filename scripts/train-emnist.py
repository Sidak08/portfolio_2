"""Train Sidak's ConvMLP on local raw EMNIST ByClass. Run with PYTHONPATH=<original repo>/src."""
import argparse, time
from pathlib import Path
import torch
from emnist_classifier.model import ConvMLPClassifier
from torchvision.datasets import EMNIST

def dataset(path, train):
    source = EMNIST(path, split='byclass', train=train)
    # Equivalent to torchvision ToTensor, including EMNIST's native orientation.
    return source.data.unsqueeze(1), source.targets

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument("data")
    parser.add_argument("output", type=Path)
    parser.add_argument("--epochs", type=int, default=10)
    args = parser.parse_args()
    device = 'cuda' if torch.cuda.is_available() else 'mps' if torch.backends.mps.is_available() else 'cpu'
    torch.manual_seed(42)
    net = ConvMLPClassifier().to(device, memory_format=torch.channels_last)
    opt = torch.optim.AdamW(net.parameters(), lr=.001, weight_decay=1e-4)
    train, test = dataset(args.data,True), dataset(args.data,False)
    print(device, train[0].shape, test[0].shape)
    best=0
    for epoch in range(1,args.epochs+1):
        start=time.time()
        net.train()
        for step, ids in enumerate(torch.randperm(len(train[1])).split(128)):
            x=train[0].index_select(0,ids).to(device).float()/255
            y=train[1].index_select(0,ids).to(device)
            opt.zero_grad(set_to_none=True)
            loss=torch.nn.functional.cross_entropy(net(x),y)
            loss.backward()
            opt.step()
            if step % 1000 == 0:
                print(epoch, step, float(loss.detach()), round(time.time()-start,2))
        net.eval()
        with torch.inference_mode():
            predictions=torch.cat([net(batch.to(device).float()/255).argmax(1).cpu() for batch in test[0].split(512)])
            accuracy=(predictions==test[1]).float().mean().item()*100
        print('epoch',epoch,accuracy,round(time.time()-start,2))
        if accuracy>best:
            best=accuracy
            torch.save(dict(model_state_dict=net.state_dict(), model_config=net.config.to_dict(), epoch=epoch, test_accuracy=accuracy),args.output)
